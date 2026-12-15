---
id: "xbuilder-demo"
productLabel: "xBuilder"
projectName: "My Adventure"
intro: "切换造型、调整示例台词，再运行项目。"
tabs: [{"id":"code","label":"Code"},{"id":"costumes","label":"Costumes"}]
previewLabel: "Preview"
spritesLabel: "Sprites"
stageLabel: "Stage"
runLabel: "Run"
stopLabel: "Stop"
readyLabel: "准备就绪"
runningLabel: "运行中"
completeLabel: "运行完成"
characterName: "Explorer"
costumes: [{"id":"explorer-a","label":"探险家 · 造型 A","assetId":"demo-costume-a"},{"id":"explorer-b","label":"探险家 · 造型 B","assetId":"demo-costume-b"}]
backdropId: "demo-stage"
scriptLines: [{"text":"Hello!","seconds":1},{"text":"Let's explore.","seconds":1},{"text":"Nice to meet you!","seconds":1}]
lineOptions: ["Hello!", "Let's explore.", "Welcome to my game!", "Nice to meet you!"]
durationOptions: [1,2,3]
codeExample: 'onStart => { say msg: "Hello!", secs:1 }'
---
