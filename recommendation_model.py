"""
智能游戏社区平台 - 混合推荐模型（神经网络增强版）
- 神经协同过滤 (NCF) 替代 ALS
- 保留 TF-IDF 内容推荐与 LSTM 时序预测
- 加权融合输出
"""

import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import tensorflow as tf
from tensorflow.keras import layers, Model, optimizers, losses, metrics
from tensorflow.keras.preprocessing.sequence import pad_sequences
from tensorflow.keras.callbacks import EarlyStopping
import warnings
warnings.filterwarnings('ignore')

# 设置随机种子保证可复现
tf.random.set_seed(42)
np.random.seed(42)

# --------------------- 1. 数据加载 ---------------------
print("📂 加载数据集...")
df_users = pd.read_excel('game_platform_dataset.xlsx', sheet_name='users')
df_games = pd.read_excel('game_platform_dataset.xlsx', sheet_name='games')
df_tags = pd.read_excel('game_platform_dataset.xlsx', sheet_name='tags')
df_game_tags = pd.read_excel('game_platform_dataset.xlsx', sheet_name='game_tags')
df_pref = pd.read_excel('game_platform_dataset.xlsx', sheet_name='user_preferences')
df_history = pd.read_excel('game_platform_dataset.xlsx', sheet_name='play_history')
df_actions = pd.read_excel('game_platform_dataset.xlsx', sheet_name='user_actions')
df_fav = pd.read_excel('game_platform_dataset.xlsx', sheet_name='favorites')

player_ids = df_users[df_users['role'] == 'player']['id'].tolist()
game_ids = df_games['id'].tolist()

# 构建用户ID和游戏ID到连续索引的映射（用于Embedding层）
user_id_to_idx = {uid: i for i, uid in enumerate(player_ids)}
game_id_to_idx = {gid: i for i, gid in enumerate(game_ids)}
idx_to_user_id = {i: uid for uid, i in user_id_to_idx.items()}
idx_to_game_id = {i: gid for gid, i in game_id_to_idx.items()}

num_users = len(player_ids)
num_games = len(game_ids)

# --------------------- 2. 神经协同过滤 (NCF) ---------------------
print("🧠 构建神经协同过滤模型 (NCF)...")

# 准备训练数据：正样本 = 游玩历史中每一条记录
positive_pairs = df_history[['user_id', 'game_id']].drop_duplicates()
positive_pairs['label'] = 1

# 负采样：为每个正样本随机采样4个负样本（用户未玩过的游戏）
negative_samples = []
for _, row in positive_pairs.iterrows():
    uid = row['user_id']
    played = set(df_history[df_history['user_id'] == uid]['game_id'].unique())
    for _ in range(4):
        neg_gid = np.random.choice(game_ids)
        while neg_gid in played:
            neg_gid = np.random.choice(game_ids)
        negative_samples.append([uid, neg_gid, 0])

df_neg = pd.DataFrame(negative_samples, columns=['user_id', 'game_id', 'label'])
train_df = pd.concat([positive_pairs, df_neg], ignore_index=True)

# 转换为索引
train_user_idx = train_df['user_id'].map(user_id_to_idx).values
train_game_idx = train_df['game_id'].map(game_id_to_idx).values
train_labels = train_df['label'].values

# 构建 NCF 模型
embedding_dim = 32

# 用户输入
user_input = layers.Input(shape=(1,), name='user_input')
user_embedding = layers.Embedding(num_users, embedding_dim, name='user_embedding')(user_input)
user_vec = layers.Flatten()(user_embedding)

# 游戏输入
game_input = layers.Input(shape=(1,), name='game_input')
game_embedding = layers.Embedding(num_games, embedding_dim, name='game_embedding')(game_input)
game_vec = layers.Flatten()(game_embedding)

# 交互层（GMF + MLP 融合，简化为拼接后过MLP）
concat = layers.Concatenate()([user_vec, game_vec])
dense1 = layers.Dense(64, activation='relu')(concat)
dense2 = layers.Dense(32, activation='relu')(dense1)
output = layers.Dense(1, activation='sigmoid')(dense2)

model_ncf = Model(inputs=[user_input, game_input], outputs=output)
model_ncf.compile(optimizer=optimizers.Adam(learning_rate=0.001),
                  loss=losses.BinaryCrossentropy(),
                  metrics=[metrics.BinaryAccuracy(), metrics.AUC()])

# 训练（反复训练，增加 epoch，加入早停防止过拟合）
early_stop = EarlyStopping(monitor='val_loss', patience=5, restore_best_weights=True)
history = model_ncf.fit(
    [train_user_idx, train_game_idx], train_labels,
    batch_size=64,
    epochs=30,
    validation_split=0.2,
    callbacks=[early_stop],
    verbose=1
)

print(f"✅ NCF 训练完成，最佳 val_loss: {min(history.history['val_loss']):.4f}")

# 提取训练好的用户和游戏嵌入向量
user_embeddings = model_ncf.get_layer('user_embedding').get_weights()[0]  # (num_users, embedding_dim)
game_embeddings = model_ncf.get_layer('game_embedding').get_weights()[0]  # (num_games, embedding_dim)

def ncf_recommend(user_id, top_k=20):
    """基于嵌入向量余弦相似度的召回"""
    if user_id not in user_id_to_idx:
        return [], []
    u_idx = user_id_to_idx[user_id]
    user_vec = user_embeddings[u_idx].reshape(1, -1)
    # 计算与所有游戏的余弦相似度
    sims = cosine_similarity(user_vec, game_embeddings).flatten()
    # 过滤已玩游戏
    played = set(df_history[df_history['user_id'] == user_id]['game_id'].unique())
    # 按相似度排序，取未玩过的 top_k
    sorted_indices = np.argsort(sims)[::-1]
    rec_games = []
    scores = []
    for idx in sorted_indices:
        gid = idx_to_game_id[idx]
        if gid not in played:
            rec_games.append(gid)
            scores.append(sims[idx])
        if len(rec_games) >= top_k:
            break
    return rec_games, scores

# --------------------- 3. TF-IDF 内容推荐（保持不变）---------------------
print("📊 构建 TF-IDF 内容推荐...")
game_tags_dict = df_game_tags.groupby('game_id')['tag_id'].apply(list).to_dict()
game_tag_text = []
for gid in game_ids:
    tag_names = [df_tags[df_tags['id'] == tid]['name'].values[0] for tid in game_tags_dict.get(gid, [])]
    game_tag_text.append(' '.join(tag_names))

tfidf = TfidfVectorizer()
game_tfidf = tfidf.fit_transform(game_tag_text)

user_pref_dict = df_pref.groupby('user_id')['tag_id'].apply(list).to_dict()
user_profiles = {}
for uid in player_ids:
    pref_tags = user_pref_dict.get(uid, [])
    if pref_tags:
        tag_names = [df_tags[df_tags['id'] == tid]['name'].values[0] for tid in pref_tags]
        user_text = ' '.join(tag_names)
        user_vec = tfidf.transform([user_text])
        user_profiles[uid] = user_vec
    else:
        user_profiles[uid] = None

def content_based_recommend(user_id, top_k=20):
    if user_id not in user_profiles or user_profiles[user_id] is None:
        popular = df_games.sort_values('download_count', ascending=False)['id'].head(top_k).tolist()
        return popular, [1.0] * len(popular)
    user_vec = user_profiles[user_id]
    sims = cosine_similarity(user_vec, game_tfidf).flatten()
    played = set(df_history[df_history['user_id'] == user_id]['game_id'].unique())
    sorted_indices = np.argsort(sims)[::-1]
    rec_games, scores = [], []
    for idx in sorted_indices:
        gid = game_ids[idx]
        if gid not in played:
            rec_games.append(gid)
            scores.append(sims[idx])
        if len(rec_games) >= top_k:
            break
    return rec_games, scores

# --------------------- 4. LSTM 时序预测（保持不变）---------------------
print("⏳ 构建 LSTM 时序模型...")
user_sequences = {}
for uid in player_ids:
    hist = df_history[df_history['user_id'] == uid].sort_values('start_time')
    seq = hist['game_id'].tolist()
    if len(seq) >= 2:
        user_sequences[uid] = seq

game_id_to_lstm_idx = {gid: i+1 for i, gid in enumerate(game_ids)}
lstm_idx_to_game_id = {i+1: gid for i, gid in enumerate(game_ids)}

X, y = [], []
seq_length = 5
for uid, seq in user_sequences.items():
    for i in range(len(seq) - seq_length):
        X.append([game_id_to_lstm_idx[g] for g in seq[i:i+seq_length]])
        y.append(game_id_to_lstm_idx[seq[i+seq_length]])

model_lstm = None
if len(X) > 0:
    X = pad_sequences(X, maxlen=seq_length, padding='pre')
    y = np.array(y)
    vocab_size = len(game_ids) + 1
    model_lstm = tf.keras.Sequential([
        layers.Embedding(vocab_size, 32, input_length=seq_length),
        layers.LSTM(64, dropout=0.2),
        layers.Dense(vocab_size, activation='softmax')
    ])
    model_lstm.compile(loss='sparse_categorical_crossentropy', optimizer='adam', metrics=['accuracy'])
    model_lstm.fit(X, y, epochs=15, batch_size=16, verbose=0)

def lstm_recommend(user_id, top_k=20):
    if model_lstm is None or user_id not in user_sequences or len(user_sequences[user_id]) < seq_length:
        return [], []
    seq = user_sequences[user_id][-seq_length:]
    seq_idx = [game_id_to_lstm_idx[g] for g in seq]
    seq_pad = pad_sequences([seq_idx], maxlen=seq_length, padding='pre')
    preds = model_lstm.predict(seq_pad, verbose=0)[0]
    played = set(df_history[df_history['user_id'] == user_id]['game_id'].unique())
    sorted_indices = np.argsort(preds)[::-1]
    rec_games, scores = [], []
    for idx in sorted_indices:
        if idx == 0:
            continue
        gid = lstm_idx_to_game_id.get(idx, None)
        if gid and gid not in played:
            rec_games.append(gid)
            scores.append(preds[idx])
        if len(rec_games) >= top_k:
            break
    return rec_games, scores

# --------------------- 5. 混合推荐融合（权重可调）---------------------
print("⚖️  混合推荐加权融合...")
def hybrid_recommend(user_id, top_k=20, alpha=0.4, beta=0.4, gamma=0.2):
    # 三路召回，各取 top_k*3
    ncf_games, ncf_scores = ncf_recommend(user_id, top_k*3)
    cb_games, cb_scores = content_based_recommend(user_id, top_k*3)
    lstm_games, lstm_scores = lstm_recommend(user_id, top_k*3)

    def normalize(scores):
        if len(scores) == 0: return []
        min_s, max_s = min(scores), max(scores)
        if max_s == min_s: return [0.5] * len(scores)
        return [(s - min_s) / (max_s - min_s) for s in scores]

    ncf_norm = normalize(ncf_scores)
    cb_norm = normalize(cb_scores)
    lstm_norm = normalize(lstm_scores)

    scores_dict = {}
    for g, s in zip(ncf_games, ncf_norm):
        scores_dict[g] = scores_dict.get(g, 0) + alpha * s
    for g, s in zip(cb_games, cb_norm):
        scores_dict[g] = scores_dict.get(g, 0) + beta * s
    for g, s in zip(lstm_games, lstm_norm):
        scores_dict[g] = scores_dict.get(g, 0) + gamma * s

    played = set(df_history[df_history['user_id'] == user_id]['game_id'].unique())
    sorted_games = sorted(scores_dict.items(), key=lambda x: x[1], reverse=True)
    filtered = [g for g, _ in sorted_games if g not in played]
    return filtered[:top_k]

# --------------------- 6. 概念验证模型（保持不变）---------------------
print("📈 概念验证模型...")
def concept_validation(genre_tags, mechanic_tags, theme_tags, perspective_tags):
    input_tags = genre_tags + mechanic_tags + theme_tags + perspective_tags
    tag_ids = []
    for tname in input_tags:
        match = df_tags[df_tags['name'] == tname]
        if not match.empty:
            tag_ids.append(match['id'].values[0])

    if not tag_ids:
        return {'market_fit': 0, 'competition': 0, 'potential': 0}

    pref_users = set()
    for tid in tag_ids:
        users_with_tag = df_pref[df_pref['tag_id'] == tid]['user_id'].tolist()
        pref_users.update(users_with_tag)
    tag_coverage = len(pref_users) / len(player_ids) if player_ids else 0

    category_games = set()
    for tid in tag_ids[:2]:
        games_with_tag = df_game_tags[df_game_tags['tag_id'] == tid]['game_id'].tolist()
        category_games.update(games_with_tag)
    if category_games:
        avg_download = df_games[df_games['id'].isin(category_games)]['download_count'].mean()
        growth = min(avg_download / 10000, 2.0)
    else:
        growth = 0.5
    market_fit = tag_coverage * growth

    same_tag_games = set()
    for tid in tag_ids:
        games_with_tag = df_game_tags[df_game_tags['tag_id'] == tid]['game_id'].tolist()
        same_tag_games.update(games_with_tag)
    game_ratio = len(same_tag_games) / len(game_ids) if game_ids else 0
    top_games = df_games[df_games['id'].isin(same_tag_games)].nlargest(5, 'download_count')
    top5_share = top_games['download_count'].sum() / df_games[df_games['id'].isin(same_tag_games)]['download_count'].sum() if same_tag_games else 0
    competition = game_ratio * top5_share
    potential = 0.6 * market_fit - 0.3 * competition + 0.1 * 0.5

    return {
        'market_fit': round(market_fit, 3),
        'competition': round(competition, 3),
        'potential': round(potential, 3)
    }

# --------------------- 7. 评估与演示 ---------------------
print("\n" + "="*50)
print("模型训练完成，开始评估与演示...")
print("="*50)

test_user = player_ids[0]
print(f"\n👤 测试用户: {df_users[df_users['id']==test_user]['username'].values[0]} (ID={test_user})")
hist_games = df_history[df_history['user_id']==test_user]['game_id'].unique()[:5]
print("📋 用户历史游玩游戏:")
for gid in hist_games:
    title = df_games[df_games['id']==gid]['title'].values[0]
    print(f"   - {title}")

print("\n🎯 混合推荐结果 (Top 5):")
recs = hybrid_recommend(test_user, top_k=5)
for i, gid in enumerate(recs, 1):
    title = df_games[df_games['id']==gid]['title'].values[0]
    print(f"   {i}. {title}")

print("\n📊 概念验证示例:")
concept = {
    'genre_tags': ['角色扮演RPG'],
    'mechanic_tags': ['肉鸽/Roguelike', '开放世界探索'],
    'theme_tags': ['科幻'],
    'perspective_tags': ['3D', '第三人称']
}
result = concept_validation(**concept)
print(f"   输入概念: 科幻 Roguelike 开放世界 RPG")
print(f"   市场匹配度: {result['market_fit']}")
print(f"   竞争强度: {result['competition']}")
print(f"   潜力得分: {result['potential']}")

# 评估指标
print("\n📏 推荐准确率离线评估 (基于用户收藏):")
hit_users = 0
total_hits = 0
total_fav = 0
test_users = player_ids[:10]
for uid in test_users:
    fav_games = set(df_fav[df_fav['user_id']==uid]['game_id'].tolist())
    if not fav_games:
        continue
    recs = hybrid_recommend(uid, top_k=5)
    hits = len(set(recs) & fav_games)
    total_hits += hits
    total_fav += len(fav_games)
    if hits > 0:
        hit_users += 1
    print(f"   用户 {uid}: 收藏 {len(fav_games)} 款, 命中 {hits} 款")

print(f"\n   Hit Rate@5: {hit_users / len(test_users):.3f}")
print(f"   Precision@5: {total_hits / (len(test_users) * 5):.3f}")
print(f"   Recall@5: {total_hits / total_fav:.3f}")

# 对比单一算法（可选）
print("\n📊 单一算法对比 (Precision@5):")
for name, func in [('NCF', ncf_recommend), ('Content', content_based_recommend)]:
    hits_single = 0
    for uid in test_users:
        recs, _ = func(uid, top_k=5)
        fav = set(df_fav[df_fav['user_id']==uid]['game_id'])
        hits_single += len(set(recs) & fav)
    print(f"   {name}: {hits_single / (len(test_users) * 5):.3f}")

print("\n✅ 模型运行完成！")