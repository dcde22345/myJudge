#!/bin/bash

echo "開始修復導入錯誤..."

# 修復 services/api 的錯誤引用
find frontend/src -type f \( -name "*.js" -o -name "*.jsx" \) | while read -r file; do
  # 將 ../../services_api 更正為 ../../services/api
  sed -i '' -e 's|from ['\''"]../../services_api['\''"]|from '\''../../services/api'\''|g' "$file"
  # 將 ../../../services_api 更正為 ../../../services/api
  sed -i '' -e 's|from ['\''"]../../../services_api['\''"]|from '\''../../../services/api'\''|g' "$file"
done

# 修復 images 的錯誤引用
find frontend/src -type f \( -name "*.js" -o -name "*.jsx" \) | while read -r file; do
  # 將 ../../images_logo.png 更正為 ../../images/logo.png
  sed -i '' -e 's|from ../../images_logo.png|from '\''../../images/logo.png'\''|g' "$file"
  # 將 ../../images_school_logo.jpg 更正為 ../../images/school_logo.jpg
  sed -i '' -e 's|from ../../images_school_logo.jpg|from '\''../../images/school_logo.jpg'\''|g' "$file"
done

# 檢查 HomePage.js 中的引用問題
if [ -f "frontend/src/pages/Home/HomePage.js" ]; then
  echo "修復 HomePage.js 中的導入錯誤..."
  sed -i '' -e 's|import logoImage from \(.*\)|import logoImage from '\''../../images/logo.png'\'';|g' "frontend/src/pages/Home/HomePage.js"
  sed -i '' -e 's|import schoolLogoImage from \(.*\)|import schoolLogoImage from '\''../../images/school_logo.jpg'\'';|g' "frontend/src/pages/Home/HomePage.js"
fi

# 檢查 ProblemPage.js 中的引用問題
if [ -f "frontend/src/pages/Problem/ProblemPage.js" ]; then
  echo "修復 ProblemPage.js 中的導入錯誤..."
  sed -i '' -e 's|import api from \(.*\)|import api from '\''../../services/api'\'';|g' "frontend/src/pages/Problem/ProblemPage.js"
fi

# 檢查 NavbarLogo.js 中的引用問題
if [ -f "frontend/src/components/Navbar/NavbarLogo.js" ]; then
  echo "修復 NavbarLogo.js 中的導入錯誤..."
  sed -i '' -e 's|import ['\''"]../../images_logo.png['\''"]|import '\''../../images/logo.png'\''|g' "frontend/src/components/Navbar/NavbarLogo.js"
fi

# 修復組件中的樣式導入路徑
if [ -f "frontend/src/components/Contest/ContestContainer/ContestContainer.js" ]; then
  echo "修復 ContestContainer.js 中的樣式導入..."
  sed -i '' -e 's|../../styles/components/Contest_ContestContainer_ContestContainer.module.css|../../../styles/components/Contest_ContestContainer_ContestContainer.module.css|g' "frontend/src/components/Contest/ContestContainer/ContestContainer.js"
fi

if [ -f "frontend/src/components/Contest/ContestListContainer/ContestListContainer.js" ]; then
  echo "修復 ContestListContainer.js 中的樣式導入..."
  sed -i '' -e 's|../../styles/components/Contest_ContestListContainer_ContestListContainer.module.css|../../../styles/components/Contest_ContestListContainer_ContestListContainer.module.css|g' "frontend/src/components/Contest/ContestListContainer/ContestListContainer.js"
fi

if [ -f "frontend/src/components/Contest/ContestResultContainer/ContestResultContainer.js" ]; then
  echo "修復 ContestResultContainer.js 中的樣式導入..."
  sed -i '' -e 's|../../styles/components/Contest_ContestResultContainer_ContestResultContainer.module.css|../../../styles/components/Contest_ContestResultContainer_ContestResultContainer.module.css|g' "frontend/src/components/Contest/ContestResultContainer/ContestResultContainer.js"
fi

if [ -f "frontend/src/components/Course/TCourseListContainer/TCourseListContainer.js" ]; then
  echo "修復 TCourseListContainer.js 中的樣式導入..."
  sed -i '' -e 's|../../styles/components/Course_TCourseListContainer_TCourseListContainer.module.css|../../../styles/components/Course_TCourseListContainer_TCourseListContainer.module.css|g' "frontend/src/components/Course/TCourseListContainer/TCourseListContainer.js"
fi

echo "導入錯誤修復完成！" 