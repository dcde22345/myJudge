#!/bin/bash

echo "開始修正頁面文件中的組件引用路徑..."

# 更新所有頁面文件中的引用路徑
find frontend/src/pages -type f \( -name "*.js" -o -name "*.jsx" \) | while read -r file; do
  echo "處理文件: $file"
  
  # 更新 ../../../components/ 形式的引用為 ../../components/
  sed -i '' -e 's|from '\''../../../components/|from '\''../../components/|g' "$file"
  
  # 更新 ../../../services/ 形式的引用為 ../../services/
  sed -i '' -e 's|from '\''../../../services/|from '\''../../services/|g' "$file"
done

echo "組件引用路徑修正完成！" 