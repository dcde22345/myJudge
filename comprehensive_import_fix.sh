#!/bin/bash

echo "開始全面修復導入錯誤..."

# 1. 修復 images 相關路徑
find frontend/src -type f \( -name "*.js" -o -name "*.jsx" \) | xargs grep -l "images_" | while read -r file; do
  echo "修復 $file 中的 images 路徑..."
  sed -i '' -e 's|images_\([^"'\'']*\)|images/\1|g' "$file"
  # 修復缺少引號的 import 語句
  sed -i '' -e 's|import \([^ ]*\) from \([^"'\'']*\)$|import \1 from '\''\2'\''|g' "$file"
  sed -i '' -e 's|import \([^ ]*\) from \([^"'\'']*\);|import \1 from '\''\2'\''|g' "$file"
done

# 2. 修復 services 相關路徑
find frontend/src -type f \( -name "*.js" -o -name "*.jsx" \) | xargs grep -l "services_" | while read -r file; do
  echo "修復 $file 中的 services 路徑..."
  sed -i '' -e 's|services_\([^"'\'']*\)|services/\1|g' "$file"
  # 修復缺少引號的 import 語句
  sed -i '' -e 's|import \([^ ]*\) from \([^"'\'']*\)$|import \1 from '\''\2'\''|g' "$file"
  sed -i '' -e 's|import \([^ ]*\) from \([^"'\'']*\);|import \1 from '\''\2'\''|g' "$file"
done

# 3. 修復組件中樣式引用的路徑
find frontend/src/components -path "*/*/*" -type f \( -name "*.js" -o -name "*.jsx" \) | while read -r file; do
  dir=$(dirname "$file")
  component_name=$(basename "$dir")
  parent_dir=$(basename "$(dirname "$dir")")
  
  echo "修復 $file 中的樣式引用路徑..."
  # 從 ../../styles/components/ 更改為 ../../../styles/components/
  sed -i '' -e 's|from ['\''"]../../styles/components/\([^"'\'']*\)['\''"]|from '\''../../../styles/components/\1'\''|g' "$file"
  # 從 import '../../styles/components/ 更改為 import '../../../styles/components/
  sed -i '' -e 's|import ['\''"]../../styles/components/\([^"'\'']*\)['\''"]|import '\''../../../styles/components/\1'\''|g' "$file"
done

# 4. 檢查並修復所有 import 中的引號問題
find frontend/src -type f \( -name "*.js" -o -name "*.jsx" \) | while read -r file; do
  # 检查是否含有不规范的 import 语句
  if grep -q "import .* from [^'\"].*[^;]$" "$file" || grep -q "import .* from [^'\"].*;" "$file"; then
    echo "修復 $file 中的 import 引號問題..."
    # 修復缺少引號和分號的 import
    sed -i '' -e 's|import \([^ ]*\) from \([^"'\'']*\)$|import \1 from '\''\2'\''|g' "$file"
    sed -i '' -e 's|import \([^ ]*\) from \([^"'\'']*\);|import \1 from '\''\2'\'';|g' "$file"
  fi
done

echo "全面修復完成！"