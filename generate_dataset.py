"""
智能游戏社区平台实验数据集生成脚本（扩展版）
- 50款游戏（成功25款 + 平庸25款）
- 50名玩家（含冷启动用户）
- 交互密度显著提升
"""

import pandas as pd
import random
from datetime import datetime, timedelta

# ==================== 1. 用户表 (users) ====================
users_data = []
# 管理员 (3人)
users_data.append([1, 'admin_super', '$2b$10$fakehash...001', '13800000001', 'admin', 'normal', None])
users_data.append([2, 'admin_user', '$2b$10$fakehash...002', '13800000002', 'user_admin', 'normal', None])
users_data.append([3, 'admin_content', '$2b$10$fakehash...003', '13800000003', 'content_admin', 'normal', None])
# 开发者 (5人)
for i in range(1, 6):
    users_data.append([3+i, f'dev_{chr(96+i)}', f'$2b$10$fakehash...{100+i}', f'1390000000{i}', 'developer', 'normal', '已批准'])
# 玩家 (40人，含冷启动)
player_ids = []
for i in range(1, 41):
    uid = 8 + i
    player_ids.append(uid)
    users_data.append([uid, f'player_{i:02d}', f'$2b$10$fakehash...{200+i}', f'150000010{i:02d}', 'player', 'normal', None])
# 冷启动玩家 (5人)
cold_ids = []
for i in range(1, 6):
    uid = 48 + i
    cold_ids.append(uid)
    users_data.append([uid, f'player_cold_{i}', f'$2b$10$fakehash...{300+i}', f'1500000200{i}', 'player', 'normal', None])
# 异常状态玩家
users_data.append([54, 'player_banned', '$2b$10$fakehash...401', '15000003001', 'player', 'banned', None])
users_data.append([55, 'player_muted', '$2b$10$fakehash...402', '15000003002', 'player', 'muted', None])
# 待审核/已驳回开发者
users_data.append([56, 'dev_pending', '$2b$10$fakehash...501', '13900001001', 'developer', 'normal', '待审核'])
users_data.append([57, 'dev_rejected', '$2b$10$fakehash...502', '13900001002', 'developer', 'normal', '已驳回'])

df_users = pd.DataFrame(users_data, columns=['id', 'username', 'password_hash', 'phone', 'role', 'status', 'developer_status'])

# ==================== 2. 标签表 (tags) ====================
tags_list = [
    (1, '角色扮演RPG', 'category'), (2, '动作游戏ACT', 'category'), (3, '策略游戏SLG', 'category'),
    (4, '冒险解谜AVG', 'category'), (5, '模拟经营SIM', 'category'), (6, '竞技对战', 'category'),
    (7, '卡牌游戏', 'category'), (8, '休闲轻量', 'category'), (9, '沙盒/开放世界', 'category'),
    (10, '生存建造', 'category'), (11, '射击游戏', 'category'), (12, '音乐/节奏', 'category'),
    (13, '恐怖/惊悚', 'category'),
    (14, '回合制', 'core_mechanic'), (15, '即时制', 'core_mechanic'), (16, '肉鸽/Roguelike', 'core_mechanic'),
    (17, '自走棋', 'core_mechanic'), (18, '放置/挂机', 'core_mechanic'), (19, '塔防', 'core_mechanic'),
    (20, '卡牌构筑', 'core_mechanic'), (21, '动作格斗', 'core_mechanic'), (22, '开放世界探索', 'core_mechanic'),
    (23, '生存', 'core_mechanic'), (24, '建造', 'core_mechanic'), (25, '解谜', 'core_mechanic'),
    (26, '跑酷', 'core_mechanic'), (27, 'MOBA', 'core_mechanic'), (28, 'FPS', 'core_mechanic'),
    (29, 'TPS', 'core_mechanic'), (30, '战棋', 'core_mechanic'), (31, '养成', 'core_mechanic'),
    (32, '收集', 'core_mechanic'),
    (33, '2D横版', 'perspective'), (34, '2D俯视角', 'perspective'), (35, '3D', 'perspective'),
    (36, '第一人称', 'perspective'), (37, '第三人称', 'perspective'), (38, '等距视角(斜45°)', 'perspective'),
    (39, '自由视角', 'perspective'),
    (40, '硬核', 'difficulty'), (41, '中度', 'difficulty'), (42, '休闲', 'difficulty'),
    (43, '碎片化(5-15分钟)', 'difficulty'), (44, '长局/长线养成', 'difficulty'),
    (45, '纯单人', 'social'), (46, '双人合作', 'social'), (47, '多人联机', 'social'),
    (48, 'PVP', 'social'), (49, '组队/公会', 'social'), (50, '弱社交', 'social'),
    (51, '二次元', 'art_style'), (52, '国风/水墨', 'art_style'), (53, '写实', 'art_style'),
    (54, '像素', 'art_style'), (55, '卡通/Q版', 'art_style'), (56, '低模LowPoly', 'art_style'),
    (57, '暗黑/废土', 'art_style'), (58, '科幻赛博', 'art_style'),
    (59, '奇幻', 'theme'), (60, '科幻', 'theme'), (61, '末日废土', 'theme'),
    (62, '仙侠/武侠', 'theme'), (63, '中世纪', 'theme'), (64, '现代都市', 'theme'),
    (65, '历史', 'theme'), (66, '恐怖', 'theme'), (67, '校园', 'theme'),
    (68, '机甲', 'theme'), (69, '克苏鲁', 'theme'),
    (70, '免费+内购', 'payment'), (71, '买断制', 'payment'), (72, '无内购', 'payment'),
    (73, '订阅', 'payment'), (74, '试玩', 'payment'),
    (75, '剧情向', 'feature'), (76, '高画质', 'feature'), (77, '可离线', 'feature'),
    (78, '适合新手', 'feature'), (79, '适合摸鱼', 'feature'), (80, '轻度护肝', 'feature'),
    (81, '多人欢乐', 'feature'), (82, '手残友好', 'feature')
]
df_tags = pd.DataFrame(tags_list, columns=['id', 'name', 'dimension'])

# ==================== 3. 游戏表 (games) ====================
games_data = []
# 成功游戏 25款
game_titles = [
    ('银河征途', '科幻开放世界RPG，融合Roguelike', 4.8, 85000),
    ('像素地牢', '像素风Roguelike地牢探险', 4.7, 62000),
    ('王国重建', '中世纪模拟经营，建造王国', 4.6, 71000),
    ('暗黑遗迹', '暗黑风格动作RPG，海量装备', 4.5, 54000),
    ('卡牌大师', '卡牌构筑Roguelike，策略深度高', 4.8, 93000),
    ('生存边缘', '末日废土生存建造', 4.4, 48000),
    ('仙剑问道', '仙侠开放世界RPG', 4.7, 76000),
    ('机甲风暴', '科幻机甲动作，PVP对战', 4.3, 41000),
    ('校园物语', '校园模拟养成，恋爱成长', 4.5, 39000),
    ('克苏鲁的呼唤', '恐怖解谜，沉浸剧情', 4.6, 33000),
    ('自走棋传奇', '自走棋策略对战', 4.2, 28000),
    ('牧场时光', '休闲模拟经营，小镇社交', 4.5, 45000),
    ('跑酷英雄', '横版跑酷，碎片时间', 4.0, 19000),
    ('塔防纪元', '策略塔防，多样炮塔', 4.3, 31000),
    ('战棋风云', '硬核战棋策略，历史战役', 4.4, 22000),
    ('暗影刺客', '潜行动作，赛博朋克题材', 4.4, 37000),
    ('魔法学院', '魔法养成模拟，开放世界', 4.5, 49000),
    ('废土车手', '末日飙车射击，改装车辆', 4.2, 28000),
    ('精灵契约', '二次元卡牌养成，精美立绘', 4.3, 52000),
    ('地牢守护者', '塔防+动作RPG，多人联机', 4.6, 61000),
    ('星空农场', '科幻题材农场模拟，探索外星', 4.1, 23000),
    ('武林群侠传', '武侠RPG，高自由度剧情', 4.7, 78000),
    ('恐怖医院', '第一人称恐怖解谜，沉浸体验', 4.3, 19000),
    ('赛车计划', '写实赛车模拟，真实物理', 4.0, 15000),
    ('音乐精灵', '二次元音乐节奏，原创曲库', 4.5, 32000),
]
# 平庸游戏 25款
mediocre_titles = [
    ('普通RPG', '传统回合制RPG，缺乏创新', 3.2, 3400),
    ('换皮FPS', '模仿热门FPS，画面粗糙', 2.8, 1200),
    ('粗糙模拟', '模拟经营玩法单一', 3.0, 2100),
    ('无聊塔防', '塔防关卡设计平庸', 3.3, 1800),
    ('卡牌劣作', '卡牌平衡差，氪金严重', 2.9, 950),
    ('垃圾跑酷', '跑酷手感极差', 2.5, 600),
    ('抄袭自走棋', '抄袭热门自走棋，无优化', 2.7, 800),
    ('粗制FPS', '枪械手感差，BUG多', 2.6, 450),
    ('骗氪卡牌', '强制内购，不氪不能玩', 2.4, 300),
    ('烂尾RPG', '剧情未完，半成品', 2.8, 520),
    ('闪退模拟', '模拟经营，频繁闪退', 2.3, 180),
    ('广告塔防', '每关必看广告', 2.1, 220),
    ('盗版战棋', '盗用素材，玩法抄袭', 2.0, 50),
    ('换皮卡牌', '抽卡概率极低，逼氪严重', 2.7, 800),
    ('无聊挂机', '放置玩法单一，缺乏成长感', 2.9, 1200),
    ('闪退射击', '优化极差，频繁闪退', 2.3, 300),
    ('广告模拟器', '每操作一次看广告', 2.0, 150),
    ('山寨MOBA', '抄袭热门MOBA，手感僵硬', 2.5, 600),
    ('粗糙解谜', '谜题逻辑混乱，提示不足', 2.8, 400),
    ('虚假开放世界', '地图大但空无一物', 2.6, 500),
    ('劣质恐怖', 'Jump Scare 滥用，毫无恐怖感', 2.4, 350),
    ('氪金战棋', '不充钱无法推进关卡', 2.2, 200),
    ('Bug RPG', '主线任务卡死，无法通关', 2.1, 100),
    ('测试游戏A', '测试用，不公开', 3.0, 0),
    ('测试游戏B', '测试用，待审核', 3.5, 0)
]

for i, (title, desc, rating, dload) in enumerate(game_titles + mediocre_titles, start=1):
    uploader_id = random.choice([4,5,6,7,8])
    status = 'approved' if i <= 48 else 'pending'
    games_data.append([i, title, desc, rating, uploader_id, status, dload])

df_games = pd.DataFrame(games_data, columns=['id', 'title', 'description', 'rating', 'uploader_id', 'status', 'download_count'])

# ==================== 4. 游戏标签关联 ====================
game_tags_data = []
game_tag_map = {
    1: [1,16,22,35,37,60,71,75],
    2: [4,16,54,34,40,59,71],
    3: [5,24,63,35,39,44,71],
    4: [1,15,57,35,37,59,71],
    5: [7,20,16,34,41,59,71],
    6: [10,23,24,35,36,61,71],
    7: [1,22,15,35,37,62,71,75],
    8: [2,21,68,35,37,48,60,71],
    9: [5,31,67,35,37,42,70,75],
    10: [4,25,69,35,36,40,66,71],
    11: [6,17,30,35,37,48,70],
    12: [5,31,24,35,37,42,64,70],
    13: [8,26,33,42,43,70,78],
    14: [3,19,35,37,41,70,79],
    15: [3,30,35,37,40,65,71],
    16: [2,21,58,35,37,60,71],
    17: [5,31,9,35,39,59,71],
    18: [11,29,61,35,36,71],
    19: [7,20,51,34,41,59,70],
    20: [19,1,47,35,37,59,71],
    21: [5,9,60,35,39,42,71],
    22: [1,22,62,35,37,71,75],
    23: [13,25,66,35,36,40,71],
    24: [11,26,64,35,37,41,70],
    25: [12,42,51,33,43,70,78],
}
for gid, tags in game_tag_map.items():
    for tid in tags:
        game_tags_data.append([gid, tid])
for gid in range(26, 51):
    num_tags = random.randint(3, 6)
    selected = random.sample(range(1, 83), num_tags)
    for tid in selected:
        game_tags_data.append([gid, tid])

df_game_tags = pd.DataFrame(game_tags_data, columns=['game_id', 'tag_id'])

# ==================== 5. 用户偏好 ====================
pref_data = []
# 为每个活跃玩家分配偏好标签（5-10个）
for uid in player_ids:
    num_pref = random.randint(5, 10)
    tags = random.sample(range(1, 83), num_pref)
    for tid in tags:
        pref_data.append([uid, tid])
# 冷启动玩家也分配偏好
for uid in cold_ids:
    num_pref = random.randint(3, 7)
    tags = random.sample(range(1, 83), num_pref)
    for tid in tags:
        pref_data.append([uid, tid])

df_pref = pd.DataFrame(pref_data, columns=['user_id', 'tag_id'])

# ==================== 6. 游玩历史 (扩展) ====================
history_data = []
base_date = datetime(2026, 3, 1)
hid = 1
for uid in player_ids:
    # 每个玩家玩 5-12 款成功游戏
    games_played = random.sample(range(1, 26), random.randint(5, 12))
    for gid in games_played:
        times = random.randint(2, 6)  # 每款游戏多次游玩
        for _ in range(times):
            start = base_date + timedelta(days=random.randint(0, 40), hours=random.randint(8, 23))
            duration = random.randint(30, 200) if gid <= 25 else random.randint(5, 30)
            end = start + timedelta(minutes=duration)
            history_data.append([hid, uid, gid, start.strftime('%Y-%m-%d %H:%M:%S'), end.strftime('%Y-%m-%d %H:%M:%S'), duration])
            hid += 1
    # 部分玩家玩平庸游戏
    if random.random() < 0.4:
        gid = random.randint(26, 45)
        start = base_date + timedelta(days=random.randint(20, 50), hours=random.randint(8, 23))
        duration = random.randint(5, 25)
        end = start + timedelta(minutes=duration)
        history_data.append([hid, uid, gid, start.strftime('%Y-%m-%d %H:%M:%S'), end.strftime('%Y-%m-%d %H:%M:%S'), duration])
        hid += 1

df_history = pd.DataFrame(history_data, columns=['id', 'user_id', 'game_id', 'start_time', 'end_time', 'duration_minutes'])

# ==================== 7. 用户行为 ====================
actions_data = []
aid = 1
for _, row in df_history.iterrows():
    uid, gid, st = row['user_id'], row['game_id'], row['start_time']
    st_dt = datetime.strptime(st, '%Y-%m-%d %H:%M:%S')
    actions_data.append([aid, uid, 'view', 'game', gid, 1, (st_dt - timedelta(minutes=5)).strftime('%Y-%m-%d %H:%M:%S')])
    aid += 1
    actions_data.append([aid, uid, 'download', 'game', gid, 1, st])
    aid += 1
    if random.random() < 0.35:
        actions_data.append([aid, uid, 'favorite', 'game', gid, 1, (st_dt + timedelta(minutes=30)).strftime('%Y-%m-%d %H:%M:%S')])
        aid += 1

df_actions = pd.DataFrame(actions_data, columns=['id', 'user_id', 'action_type', 'target_type', 'target_id', 'status', 'created_at'])

# ==================== 8. 收藏表 ====================
favorites_data = []
for uid in player_ids:
    fav_games = random.sample(range(1, 26), random.randint(2, 6))
    for gid in fav_games:
        favorites_data.append([uid, gid])
df_fav = pd.DataFrame(favorites_data, columns=['user_id', 'game_id'])

# ==================== 导出Excel ====================
with pd.ExcelWriter('game_platform_dataset.xlsx', engine='openpyxl') as writer:
    df_users.to_excel(writer, sheet_name='users', index=False)
    df_tags.to_excel(writer, sheet_name='tags', index=False)
    df_games.to_excel(writer, sheet_name='games', index=False)
    df_game_tags.to_excel(writer, sheet_name='game_tags', index=False)
    df_pref.to_excel(writer, sheet_name='user_preferences', index=False)
    df_history.to_excel(writer, sheet_name='play_history', index=False)
    df_actions.to_excel(writer, sheet_name='user_actions', index=False)
    df_fav.to_excel(writer, sheet_name='favorites', index=False)

print("✅ 扩展数据集生成成功！文件名：game_platform_dataset.xlsx")
print(f"   用户：{len(df_users)} 人，游戏：{len(df_games)} 款，交互记录：{len(df_history)} 条")