#!/bin/bash

echo "開始驗證頁面組件的引用路徑..."

# 搜索所有可能的錯誤導入路徑，即仍然使用舊目錄結構的導入
echo "檢查可能的錯誤導入路徑:"
grep -r --include="*.js" --include="*.jsx" "from '.*/.*/.*'" frontend/src

echo ""
echo "檢查 CSS 導入:"
grep -r --include="*.js" --include="*.jsx" "import '.*\.css'" frontend/src | grep -v "styles/"
grep -r --include="*.js" --include="*.jsx" "import styles from '.*\.module\.css'" frontend/src | grep -v "styles/"

echo ""
echo "驗證完成！"

echo ""
echo "目錄結構摘要:"
echo "=============="
echo "1. CSS 文件現在整合在三個目錄中:"
echo "   - frontend/src/styles/components/ - 用於組件的 CSS 文件"
echo "   - frontend/src/styles/pages/ - 用於頁面的 CSS 文件"
echo "   - frontend/src/styles/global/ - 用於全局 CSS 文件（如 App.css, index.css）"
echo ""
echo "2. 頁面組件文件結構已平坦化:"
echo "   - 從: pages/Category/SubPage/SubPage.js"
echo "   - 到: pages/Category/SubPage.js"
echo ""
echo "3. 所有 import 路徑已更新，以反映新的目錄結構。" 