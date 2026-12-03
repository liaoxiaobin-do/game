"""
绘制用户画像四维模型雷达图
用于论文图4-4
"""

import matplotlib.pyplot as plt
import numpy as np

# 设置中文字体（Windows 系统通常用 SimHei，macOS 用 PingFang SC）
plt.rcParams['font.sans-serif'] = ['SimHei', 'Microsoft YaHei', 'PingFang SC']
plt.rcParams['axes.unicode_minus'] = False  # 解决负号显示问题

# ==================== 数据定义 ====================
# 四个维度的指标名称
categories = ['基本属性', '游戏偏好', '行为特征', '需求倾向']

# 每个维度下的具体指标（共12个）
labels = [
    '年龄适配度',      # 基本属性
    '设备匹配度',      # 基本属性
    '地域覆盖度',      # 基本属性
    'RPG偏好',         # 游戏偏好
    'FPS偏好',         # 游戏偏好
    '模拟经营偏好',    # 游戏偏好
    '活跃天数',        # 行为特征
    '平均游玩时长',    # 行为特征
    '付费意愿',        # 行为特征
    '社交需求',        # 需求倾向
    '竞技需求',        # 需求倾向
    '休闲需求'         # 需求倾向
]

# 示例用户A的各项分值（范围 0~1）
values = [0.8, 0.7, 0.6, 0.9, 0.3, 0.6, 0.8, 0.7, 0.4, 0.7, 0.5, 0.8]

# 为区分四个维度，给不同维度的指标分配不同颜色
dimension_colors = ['#2E86AB', '#A23B72', '#F18F01', '#73AB84']
# 每个维度包含的指标数量
dim_sizes = [3, 3, 3, 3]
# 每个维度的起始索引（提前定义，供后续使用）
start_indices = [0, 3, 6, 9]

# ==================== 雷达图绘制 ====================
# 计算角度（将圆周等分为 len(labels) 份）
angles = np.linspace(0, 2 * np.pi, len(labels), endpoint=False).tolist()
# 闭合图形：在末尾添加第一个角度
angles += angles[:1]
values += values[:1]

# 创建画布
fig, ax = plt.subplots(figsize=(10, 10), subplot_kw=dict(projection='polar'))
fig.patch.set_facecolor('white')  # 背景白色

# 绘制填充区域
ax.fill(angles, values, color='#5B8FB9', alpha=0.4, label='示例用户A')

# 绘制轮廓线
ax.plot(angles, values, color='#2E5A7D', linewidth=2, marker='o', markersize=6)

# ==================== 样式设置 ====================
# 设置刻度标签（指标名称）
ax.set_xticks(angles[:-1])
ax.set_xticklabels(labels, fontsize=11)

# 设置径向刻度范围
ax.set_ylim(0, 1)
ax.set_yticks([0.2, 0.4, 0.6, 0.8, 1.0])
ax.set_yticklabels(['0.2', '0.4', '0.6', '0.8', '1.0'], fontsize=9)
ax.set_rlabel_position(30)  # 刻度标签位置

# 网格线样式
ax.grid(True, linestyle='--', linewidth=0.5, alpha=0.7)

# 为不同维度的指标标签着色
for i, (size, color) in enumerate(zip(dim_sizes, dimension_colors)):
    start = start_indices[i]
    end = start + size
    for j in range(start, end):
        ax.get_xticklabels()[j].set_color(color)
        ax.get_xticklabels()[j].set_fontweight('bold')

# 添加维度标注（在图的外围）
angle_offset = 2 * np.pi / len(labels)
for i, (dim_name, size) in enumerate(zip(categories, dim_sizes)):
    # 计算该维度所有指标的中心角度
    start = start_indices[i]
    end = start + size
    mid_angle = np.mean(angles[start:end])  # 取该维度指标角度的平均值
    # 将标注放在略大于1的位置
    ax.text(mid_angle, 1.15, dim_name, ha='center', va='center',
            fontsize=13, fontweight='bold', color=dimension_colors[i])



# 图例
ax.legend(loc='upper right', bbox_to_anchor=(1.2, 1.0), fontsize=11)

# 添加说明文字
fig.text(0.5, 0.02, '注：分值越高表示用户在该指标上的倾向越强',
         ha='center', fontsize=10, color='gray')

# 调整布局
plt.tight_layout()

# ==================== 保存图片 ====================

print("✅ 图片已保存为：图4-4_用户画像四维模型图.png")

# 显示图片
plt.show()