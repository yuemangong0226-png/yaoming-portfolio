---
id: "research-interaction"
modelLabel: "信任形成机制"
reliabilityLabel: "感知可靠性"
trustLabel: "人机信任"
trustCoefficient: 0.716
sampleCount: 312
sampleLabel: "有效研究样本"
methodShort: "SEM"
methodLabel: "结构方程模型"
variables:
  - id: "explainability"
    label: "感知可解释性"
    english: "Explainability"
    coefficient: 0.601
    description: "感知可解释性与感知可靠性呈显著正向关联；用户理解 AI 工作过程，是可靠性判断的重要依据。"
  - id: "alignment"
    label: "感知意图对齐"
    english: "Intention Alignment"
    coefficient: 0.476
    description: "AI 是否遵循用户目标与约束，与感知可靠性呈显著正向关联。"
  - id: "agency"
    label: "感知自主掌控感"
    english: "User Agency"
    coefficient: 0.091
    description: "掌控感与可靠性的关联较弱，其经可靠性关联信任的间接效应未达到常用显著性阈值（p = 0.052）。"
modelNote: "根据公开论文 Figure 2、Table 8 简化；标准化路径系数反映统计关联，并非因果或实时预测。"
---
