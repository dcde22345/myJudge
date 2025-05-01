#!/bin/bash

echo "開始更新頁面文件的引用路徑..."

# 在所有 JS 和 JSX 文件中更新引用路徑
# 1. 將 import X from './PageName/PageName' 更新為 import X from './PageName'
# 2. 將 import X from './SubName/FileName' 更新為 import X from './SubName_FileName'
find frontend/src -type f \( -name "*.js" -o -name "*.jsx" \) | while read -r file; do
  echo "處理文件: $file"
  
  # 更新 './SubFolder/SubFolder' 形式的引用為 './SubFolder'
  sed -i '' -E 's|from ['\''"](\./[^/]+)/\1['\''"]|from \1"|g' "$file"
  
  # 更新 '../FolderName/SubFolder/SubFolder' 形式的引用為 '../FolderName/SubFolder'
  sed -i '' -E 's|from ['\''"](\.\./[^/]+/[^/]+)/\2['\''"]|from \1"|g' "$file"
  
  # 更新 './SubFolder/OtherFile' 形式的引用為 './SubFolder_OtherFile'
  sed -i '' -E 's|from ['\''"](\./[^/]+)/([^/]+)['\''"]|from \1_\2"|g' "$file"
  
  # 更新 '../FolderName/SubFolder/OtherFile' 形式的引用為 '../FolderName/SubFolder_OtherFile'
  sed -i '' -E 's|from ['\''"](\.\./[^/]+/[^/]+)/([^/]+)['\''"]|from \1_\2"|g' "$file"
done

echo "引用路徑更新完成!"

# 檢查並清理空的子目錄
echo "清理空的子目錄..."
find frontend/src/pages -mindepth 2 -type d | while read -r dir; do
  if [ -z "$(ls -A "$dir")" ]; then
    rmdir "$dir"
    echo "刪除空目錄: $dir"
  fi
done

echo "處理完成！" 