#!/bin/bash

# 平坦化頁面目錄結構
echo "開始平坦化頁面目錄結構..."

# 遍歷 pages 下的所有子目錄
for dir in frontend/src/pages/*; do
  # 檢查是否是目錄
  if [ -d "$dir" ]; then
    dir_name=$(basename "$dir")
    echo "處理目錄: $dir_name"
    
    # 尋找該目錄下的所有子目錄
    for subdir in "$dir"/*; do
      if [ -d "$subdir" ]; then
        subdir_name=$(basename "$subdir")
        echo "  處理子目錄: $subdir_name"
        
        # 移動子目錄中的JS文件到父目錄
        for js_file in "$subdir"/*.js "$subdir"/*.jsx; do
          if [ -f "$js_file" ]; then
            file_name=$(basename "$js_file")
            # 如果檔案名與目錄名相同，則不變檔名
            if [ "${file_name%.*}" = "$subdir_name" ]; then
              target="$dir/$file_name"
            else
              # 否則添加前綴以避免檔名衝突
              target="$dir/${subdir_name}_${file_name}"
            fi
            
            # 移動文件
            mv "$js_file" "$target"
            echo "    移動 $js_file 到 $target"
          fi
        done
        
        # 檢查子目錄是否已空
        if [ -z "$(ls -A "$subdir")" ]; then
          rmdir "$subdir"
          echo "    刪除空目錄: $subdir"
        else
          echo "    子目錄 $subdir 不為空，保留"
        fi
      fi
    done
  fi
done

echo "頁面目錄結構平坦化完成!"

# 更新 import 語句引用路徑
echo "開始更新 import 引用路徑..."

# 首先搜集所有已移動檔案的新舊路徑對應
declare -A file_mapping

# 構建檔案映射
for dir in frontend/src/pages/*; do
  if [ -d "$dir" ]; then
    dir_name=$(basename "$dir")
    for js_file in "$dir"/*.js "$dir"/*.jsx; do
      if [ -f "$js_file" ]; then
        file_name=$(basename "$js_file")
        # 假設原始路徑
        old_path="./pages/$dir_name/${file_name%_*}/${file_name##*_}"
        new_path="./pages/$dir_name/$file_name"
        
        file_mapping["$old_path"]="$new_path"
      fi
    done
  fi
done

# 更新引用路徑
find frontend/src -type f \( -name "*.js" -o -name "*.jsx" \) -exec sed -i '' \
  -e 's|import \(.*\) from '\''../\([^/]*\)/\([^/]*\)/\3'\''|import \1 from "../\2/\3"|g' \
  -e 's|import \(.*\) from '\''../\([^/]*\)/\([^/]*\)/\([^/]*\)'\''|import \1 from "../\2/\3_\4"|g' \
  -e 's|import \(.*\) from '\''\./\([^/]*\)/\2'\''|import \1 from "./\2"|g' \
  -e 's|import \(.*\) from '\''\./\([^/]*\)/\([^/]*\)'\''|import \1 from "./\2_\3"|g' \
  {} \;

echo "引用路徑更新完成!" 