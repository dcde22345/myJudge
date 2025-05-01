#!/bin/bash

echo "開始清理頁面目錄中的CSS文件..."

# 尋找並刪除所有頁面目錄中的CSS文件
find frontend/src/pages -name "*.css" -o -name "*.module.css" | while read -r css_file; do
  if [ -f "$css_file" ]; then
    echo "刪除 CSS 文件: $css_file"
    rm "$css_file"
  fi
done

echo "CSS 文件清理完成！"

# 再次檢查並清理空的子目錄
echo "清理空的子目錄..."
empty_dirs_found=0

while true; do
  empty_dirs_found=0
  while read -r dir; do
    if [ -z "$(ls -A "$dir")" ]; then
      rmdir "$dir"
      echo "刪除空目錄: $dir"
      empty_dirs_found=1
    fi
  done < <(find frontend/src/pages -mindepth 2 -type d)
  
  # 如果本次迭代沒有找到空目錄，則退出循環
  if [ "$empty_dirs_found" -eq 0 ]; then
    break
  fi
done

echo "處理完成！頁面目錄結構已平坦化。" 