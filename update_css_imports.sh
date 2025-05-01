#!/bin/bash

# 更新組件文件中的CSS導入
find frontend/src/components -type f \( -name "*.js" -o -name "*.jsx" \) | while read -r file; do
  # 獲取相對目錄路徑
  component_dir=$(echo "$file" | sed -E 's|^frontend/src/components/||' | sed -E 's|/[^/]+$||')
  file_name=$(basename "$file" .js)
  file_name=${file_name%.jsx}  # 移除可能的.jsx後綴
  prefix=$(echo "$component_dir" | tr '/' '_')

  # 更新相對路徑導入 './XXX.css'
  sed -i '' -e "s|import ['\"]\\./\\([^/]*\\)\\.css['\"]|import '../../styles/components/${prefix}_\\1.css'|g" "$file"
  
  # 更新相對路徑導入 '../XXX/XXX.css'
  sed -i '' -e "s|import ['\"]\\.\\./.*/\\([^/]*\\)\\.css['\"]|import '../../styles/components/\\1.css'|g" "$file"
  
  # 更新 './XXX.module.css' 類型導入為styles導入
  sed -i '' -e "s|import styles from ['\"]\\./\\([^/]*\\)\\.module\\.css['\"]|import styles from '../../styles/components/${prefix}_\\1.module.css'|g" "$file"
  
  # 更新 '../XXX/XXX.module.css' 類型導入為styles導入
  sed -i '' -e "s|import styles from ['\"]\\.\\./.*/\\([^/]*\\)\\.module\\.css['\"]|import styles from '../../styles/components/\\1.module.css'|g" "$file"
  
  # 直接更新特定文件的導入 (例如 './Dashboard.css')
  component_basename=$(basename "$component_dir")
  sed -i '' -e "s|import ['\"]\\./\\($component_basename\\.css\\)['\"]|import '../../styles/components/${prefix}_\\1'|g" "$file"
done

# 更新頁面文件中的CSS導入
find frontend/src/pages -type f \( -name "*.js" -o -name "*.jsx" \) | while read -r file; do
  # 獲取相對目錄路徑
  page_dir=$(echo "$file" | sed -E 's|^frontend/src/pages/||' | sed -E 's|/[^/]+$||')
  file_name=$(basename "$file" .js)
  file_name=${file_name%.jsx}  # 移除可能的.jsx後綴
  prefix=$(echo "$page_dir" | tr '/' '_')

  # 更新相對路徑導入 './XXX.css'
  sed -i '' -e "s|import ['\"]\\./\\([^/]*\\)\\.css['\"]|import '../../styles/pages/${prefix}_\\1.css'|g" "$file"
  
  # 更新相對路徑導入 '../XXX/XXX.css'
  sed -i '' -e "s|import ['\"]\\.\\./.*/\\([^/]*\\)\\.css['\"]|import '../../styles/pages/\\1.css'|g" "$file"
  
  # 更新 './XXX.module.css' 類型導入為styles導入
  sed -i '' -e "s|import styles from ['\"]\\./\\([^/]*\\)\\.module\\.css['\"]|import styles from '../../styles/pages/${prefix}_\\1.module.css'|g" "$file"
  
  # 更新 '../XXX/XXX.module.css' 類型導入為styles導入
  sed -i '' -e "s|import styles from ['\"]\\.\\./.*/\\([^/]*\\)\\.module\\.css['\"]|import styles from '../../styles/pages/\\1.module.css'|g" "$file"
  
  # 直接更新特定文件的導入 (例如 './HomePage.css')
  page_basename=$(basename "$page_dir")
  sed -i '' -e "s|import ['\"]\\./\\($page_basename\\.css\\)['\"]|import '../../styles/pages/${prefix}_\\1'|g" "$file"
done

# 特別處理App.js和index.js中的CSS導入
sed -i '' -e "s|import ['\"]\\./App\\.css['\"]|import './styles/global/App.css'|g" frontend/src/App.js
sed -i '' -e "s|import ['\"]\\./index\\.css['\"]|import './styles/global/index.css'|g" frontend/src/index.js

echo "Updated all CSS import paths in JS files." 