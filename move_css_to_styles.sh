#!/bin/bash

# 清空並重新創建styles目錄
rm -rf frontend/src/styles
mkdir -p frontend/src/styles/{components,pages,global}

# 複製全局CSS文件
cp frontend/src/App.css frontend/src/styles/global/
cp frontend/src/index.css frontend/src/styles/global/
echo "Copied global CSS files to frontend/src/styles/global/"

# 複製組件CSS文件 - 扁平化目錄結構
for file in $(find frontend/src/components -name "*.css" -o -name "*.module.css"); do
  # 提取文件名
  filename=$(basename "$file")
  # 添加前綴以避免重名
  component_dir=$(echo "$file" | sed -E 's|^frontend/src/components/||' | sed -E 's|/[^/]+$||')
  prefix=$(echo "$component_dir" | tr '/' '_')
  new_filename="${prefix}_${filename}"
  # 複製文件
  cp "$file" "frontend/src/styles/components/$new_filename"
  echo "Copied $file to frontend/src/styles/components/$new_filename"
done

# 複製頁面CSS文件 - 扁平化目錄結構
for file in $(find frontend/src/pages -name "*.css" -o -name "*.module.css"); do
  # 提取文件名
  filename=$(basename "$file")
  # 添加前綴以避免重名
  page_dir=$(echo "$file" | sed -E 's|^frontend/src/pages/||' | sed -E 's|/[^/]+$||')
  prefix=$(echo "$page_dir" | tr '/' '_')
  new_filename="${prefix}_${filename}"
  # 複製文件
  cp "$file" "frontend/src/styles/pages/$new_filename"
  echo "Copied $file to frontend/src/styles/pages/$new_filename"
done

echo "All CSS files have been copied to the styles directory with flattened structure." 