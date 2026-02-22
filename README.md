# myJudge

> **This is a team project.**

myJudge 是一個類似 LeetCode 的線上程式評測平台，專為課堂情境設計。學生可以在平台上瀏覽作業題目、提交程式碼並即時取得執行結果與分數；教師則能管理課程、出作業、上傳測試資料，以及查看每位學生的繳交狀況與排行榜。

## 核心功能

- **程式碼提交與評測**：支援 Java / Python，後端自動編譯執行並對照 Test Case 計分
- **課程管理**：教師可建立課程、管理學生名單（支援 CSV 匯入）
- **作業系統**：建立作業、設定截止時間、上傳 PDF 題目說明與 Test Case
- **排行榜**：即時顯示各作業的學生成績排名
- **行事曆**：整合作業截止時間的行事曆視圖

## 技術架構

### 後端（Spring Boot 生態）

| 技術 | 版本 | 用途 |
|------|------|------|
| **Spring Boot** | 3.0.5 | 核心框架，快速建立 RESTful API |
| **Spring Web (MVC)** | — | REST Controller、HTTP 請求處理 |
| **Spring Data JPA** | — | ORM 資料存取層，搭配 Hibernate 操作 MySQL |
| **Spring Data REST** | — | 自動將 Repository 暴露為 REST 端點 |
| **Spring Security** | — | API 認證與授權（HTTP Basic Auth） |
| **Spring Boot Actuator** | — | 健康檢查端點（`/actuator/health`），用於 Docker health check |
| **Lombok** | 1.18.26 | 減少樣板程式碼（`@Getter`、`@Builder` 等） |
| **MySQL Connector** | 8.0.27 | JDBC 驅動連接 MySQL 8.0 資料庫 |
| **JUnit 5** | — | 單元測試框架 |
| **Java** | 17 | 語言版本（LTS） |
| **Gradle** | — | 建置工具 |

### 前端

| 技術 | 用途 |
|------|------|
| **React 18** | SPA 框架 |
| **React Router DOM v6** | 前端路由 |
| **Axios** | HTTP 請求 |
| **Bootstrap 5 + React Bootstrap** | UI 元件與排版 |
| **MUI X Data Grid** | 表格元件 |
| **FullCalendar** | 行事曆元件 |
| **Framer Motion** | 動畫效果 |

### 基礎設施

| 技術 | 用途 |
|------|------|
| **MySQL 8.0** | 關聯式資料庫 |
| **Docker + Docker Compose** | 容器化部署（資料庫 → 後端 → 前端依序啟動） |
| **Nginx** | 前端靜態檔案服務 + API Proxy |

---

## 資料庫設定
1. 先安裝MySQL
2. 設定MySqL與後端的連接，找到 backend\src\main\resources\application.properties 這個檔案


```
spring.datasource.url=jdbc:mysql://localhost:3306/mydb
spring.datasource.username=root
spring.datasource.password=1234

```



## 後端設定
1. 先確定有安裝Java和gradle
```
java -version
gradle -v
```

2. 到backend資料夾，執行cmd
```
gradle bootRun
```

## 如何登入後端(透過localhost:8080)
1. 找到設定檔 backend\src\main\resources\application.properties 
2. 修改以下內容，如果要修改密碼的話可以透過main.java去輸入
```
spring.security.user.name=Admin
# password: 1234
spring.security.user.password=$2a$10$Xb1h.NPwrIXCcOhn/zT2n.xRbplUyZLEaN.az2/McNadJTBNv9226
```

## 前端設定
1. 先確定有安裝node.js 和 npm，打開cmd，輸入以下指令確認
```
node -v
npm -v
```


2. 到Frontend的資料夾，打開terminal

```
npm install
```

3. 執行frontend
```
npm start
```

# 資料模型變更說明

## Teacher

| 欄位名稱 | 類型   | 狀態               | 備註                |
|----------|--------|--------------------|---------------------|
| id       | String | 不變                |                     |
| name     | String | 不變                |                     |
| password | String | 不變                |                     |
| color    | String | 重新命名為 `theme` |                     |
| theme    | String | 新增                | 替代 `color` 欄位    |

---

## Homework

| 欄位名稱           | 類型               | 狀態     | 備註                                |
|--------------------|--------------------|----------|-------------------------------------|
| id                 | long               | 不變     |                                     |
| homeworkName       | string             | 不變     |                                     |
| pdf                | longbob            | 不變     | **注意**: 確認是否為 `longblob`      |
| startTime          | Date               | 不變     |                                     |
| endTime            | Date               | 不變     |                                     |
| average            | float              | 不變     |                                     |
| contest            | Contest            | 刪除     |                                     |
| styleChecks        | StyleCheck         | 刪除     |                                     |
| styleCheckResult   | StyleCheckResult   | 刪除     |                                     |
| score              | float              | 新增     |                                     |
| answer             | ???                | 新增     | 需確認欄位類型                        |

---

## Student

| 欄位名稱          | 類型    | 狀態                | 備註                     |
|-------------------|---------|---------------------|--------------------------|
| id                | long    | 不變                 |                          |
| password          | string  | 不變                 |                          |
| name              | string  | 不變                 |                          |
| color             | string  | 重新命名為 `theme`  |                          |
| styleCheckResults | List [] | 刪除                |                          |
| theme             | string  | 新增                 | 替代 `color` 欄位         |

---

## Contest

| 欄位名稱      | 類型   | 狀態                   | 備註                          |
|---------------|--------|------------------------|-------------------------------|
| id            | long   | 不變                    |                               |
| contestName   | string | 不變                    |                               |
| totalScore    | int    | 不變                    |                               |
| startTime     | Date   | 刪除                   |                               |
| endTime       | Date   | 刪除                   |                               |
| homeworks     | list[] | 刪除                   |                               |
| name          | string | 新增                    |                               |
| totalscore    | int    | 修改為 `int`           | 確認是否需要修改型別或名稱       |
| timelimit     | ???    | 新增                    | 需確認欄位類型                      |
| conestName    | string | 新增且設為主鍵 (`key`) | **注意**: 可能為 `contestName` 的拼寫錯誤 |
| s_id          | long   | 新增                    |                               |
| question_score| list[] | 新增                    |                               |
| totalScore    | double | 修改為 `double`       | 確認是否為同一欄位的型別變更       |
| source_code   | string | 新增                    |                               |

---

## StudentHomeworkBox

| 欄位名稱          | 類型   | 狀態                         | 備註                           |
|-------------------|--------|------------------------------|--------------------------------|
| id                | long   | 不變                           | 主鍵                           |
| homeworkName      | string | 不變                           |                                |
| scores            | list[] | 不變                           |                                |
| sourceCode        | String | 不變                           |                                |
| result            | string | 重新命名為 `console_result` |                                |
| homeworkBoxName   | string | 新增                           |                                |
| hoemwork_id       | long   | 新增                           | **注意**: `homework_id` 的拼寫錯誤  |
| console_result    | string | 修改名稱                       | 替代 `result` 欄位               |
| score             | list[] | 不變                           |                                |
| function_contain  | ???    | 新增                           | 需確認欄位類型                       |

---

## ContestBox

| 欄位名稱       | 類型   | 狀態                        | 備註                            |
|----------------|--------|-----------------------------|---------------------------------|
| id             | long   | 不變                          | 主鍵                            |
| contest_name   | string | 不變                          |                                 |
| totalScore     | double | 不變                          | **注意**: 與 `Contest` 實體的 `totalScore` 類型不同 (int vs double) |
| questionscore  | list[] | 不變                          |                                 |
| conestName     | string | 新增且設為主鍵 (`key`)       | **注意**: 可能為 `contestName` 的拼寫錯誤 |
| s_id           | long   | 新增                          |                                 |
| question_score | list[] | 新增                          |                                 |
| source_code    | string | 新增                          |                                 |

# Docker 完整啟動指南

## 前置需求

### 🐳 安裝 Docker

#### macOS 用戶

**方式 1: 使用 Docker Desktop (推薦)**
1. 前往 [Docker Desktop for Mac](https://www.docker.com/products/docker-desktop/)
2. 下載並安裝 Docker Desktop for Mac
3. 啟動 Docker Desktop，等待圖標在狀態欄顯示為穩定狀態

**方式 2: 使用 Homebrew**
```bash
# 安裝 Docker Desktop
brew install --cask docker

# 啟動 Docker Desktop
open -a Docker
```

#### Windows 用戶
1. 前往 [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop/)
2. 下載並安裝 Docker Desktop for Windows
3. 重啟電腦並啟動 Docker Desktop

#### Linux 用戶
```bash
# Ubuntu/Debian
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 安裝 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 驗證安裝

```bash
# 檢查 Docker 版本
docker --version

# 檢查 Docker Compose 版本
docker compose version

# 測試 Docker 是否正常工作
docker run hello-world
```

## 快速啟動步驟

### 1. 確保 Docker 服務正在運行
確保 Docker Desktop 已經啟動並正在運行（macOS/Windows），或 Docker 服務已啟動（Linux）。

### 2. 下載/克隆項目
```bash
git clone [your-repository-url]
cd myJudge
```

### 3. 一鍵啟動所有服務
```bash
# 構建並啟動所有服務（資料庫 → 後端 → 前端）
docker compose up --build -d
```

### 4. 等待服務啟動完成
啟動過程大約需要 3-5 分鐘，系統會按照以下順序啟動：
1. **MySQL 資料庫** (約 30-60 秒)
2. **Spring Boot 後端** (約 60-90 秒)  
3. **React 前端** (約 30 秒)

### 5. 檢查服務狀態
```bash
# 查看所有容器狀態
docker compose ps

# 預期輸出應該顯示所有服務為 "Up" 或 "running" 狀態
```

### 6. 訪問應用程式
- **前端界面**: http://localhost:3000
- **後端 API**: http://localhost:8080
- **資料庫**: localhost:3307 (注意端口為 3307 以避免與本地 MySQL 衝突)

### 7. 測試帳號
系統會自動創建測試帳號：
- **教師帳號**: ID=`5678`, 密碼=`5678`

## 📊 監控和日誌

### 查看啟動日誌
```bash
# 查看所有服務的即時日誌
docker compose logs -f

# 查看特定服務日誌
docker compose logs -f database   # 資料庫日誌
docker compose logs -f backend    # 後端日誌
docker compose logs -f frontend   # 前端日誌
```

### 檢查健康狀態
```bash
# 檢查詳細狀態
docker compose ps

# 檢查特定容器健康狀態
docker inspect myjudge-database --format='{{.State.Status}}'
docker inspect myjudge-backend --format='{{.State.Status}}'
docker inspect myjudge-frontend --format='{{.State.Status}}'
```

## 🛠️ 常用操作命令

### 停止和重啟
```bash
# 停止所有服務
docker compose down

# 停止特定服務
docker compose stop frontend

# 重啟特定服務
docker compose restart backend

# 重啟所有服務
docker compose restart
```

### 重新構建
```bash
# 重新構建並啟動（當代碼有更新時）
docker compose up --build -d

# 只重新構建特定服務
docker compose build frontend
docker compose up frontend -d
```

### 清理和重置
```bash
# 停止並刪除所有容器（保留數據）
docker compose down

# 停止並刪除所有容器和數據卷
docker compose down -v

# 清理未使用的 Docker 資源
docker system prune -f
```

## 🔧 故障排除

### 常見問題及解決方案

#### 問題 1: 端口被佔用
```bash
# 錯誤信息: "Port is already in use"
# 解決方法: 查看並停止佔用端口的服務
lsof -i :3000  # 檢查 3000 端口
lsof -i :8080  # 檢查 8080 端口
lsof -i :3307  # 檢查 3307 端口

# 修改 docker-compose.yaml 中的端口映射
# 例如: "3001:80" 替代 "3000:80"
```

#### 問題 2: Docker 服務未啟動
```bash
# macOS/Windows: 啟動 Docker Desktop
open -a Docker

# Linux: 啟動 Docker 服務
sudo systemctl start docker
```

#### 問題 3: 構建失敗
```bash
# 清理並重新構建
docker compose down
docker system prune -f
docker compose up --build --no-cache -d
```

#### 問題 4: 資料庫連接失敗
```bash
# 檢查資料庫是否正在運行
docker compose logs database

# 測試資料庫連接
docker compose exec database mysqladmin ping -h localhost -u root -prootpassword
```

#### 問題 5: 服務啟動順序問題
```bash
# 手動按順序啟動
docker compose up database -d
sleep 30
docker compose up backend -d
sleep 30
docker compose up frontend -d
```

### 獲取幫助
```bash
# 查看 Docker Compose 幫助
docker compose --help

# 查看特定命令幫助
docker compose up --help
```

## 💡 開發提示

### 開發模式
如果您正在進行開發，建議：
1. 只啟動資料庫服務用 Docker
2. 在本地運行後端和前端以便即時重載

```bash
# 只啟動資料庫
docker compose up database -d

# 然後在本地啟動後端和前端（參考上面的本地開發指南）
```

### 數據持久化
- 資料庫數據存儲在 Docker volume `mysql_data` 中
- 即使刪除容器，數據也會保留
- 要完全重置數據，使用 `docker compose down -v`

---

# Docker 部署說明

本項目包含了完整的 Docker 化配置，包括前端 React 應用程式、後端 Spring Boot 應用程式和 MySQL 資料庫。

**⚠️ 重要：資料庫會先啟動，後端會等待資料庫完全就緒後再啟動，前端會等待後端就緒後再啟動。**

## 啟動順序

1. **MySQL 資料庫** → 首先啟動並通過健康檢查
2. **Spring Boot 後端** → 等待資料庫就緒後啟動
3. **React 前端** → 等待後端就緒後啟動

## 文件結構

```
myJudge/
├── docker-compose.yaml          # Docker Compose 配置文件
├── database/
│   └── init/
│       └── 01-init.sql          # 資料庫初始化腳本
├── backend/
│   ├── Dockerfile              # 後端 Docker 配置
│   └── .dockerignore           # 後端 Docker 忽略文件
├── frontend/
│   ├── Dockerfile              # 前端 Docker 配置
│   ├── nginx.conf              # Nginx 配置
│   └── .dockerignore           # 前端 Docker 忽略文件
```

## 快速開始

### 1. 構建並啟動所有服務

```bash
# 在項目根目錄下執行
docker-compose up --build -d
```

**啟動過程會按照以下順序進行：**
1. 首先啟動 MySQL 資料庫容器
2. 等待資料庫健康檢查通過（約 30-60 秒）
3. 啟動 Spring Boot 後端容器
4. 等待後端健康檢查通過（約 60-90 秒）
5. 最後啟動 React 前端容器

### 2. 查看服務狀態

```bash
docker-compose ps
```

### 3. 查看啟動日誌

```bash
# 查看所有服務日誌
docker-compose logs -f

# 查看特定服務日誌
docker-compose logs -f database
docker-compose logs -f backend
docker-compose logs -f frontend
```

## 服務訪問

- **前端應用程式**: http://localhost:3000
- **後端 API**: http://localhost:8080
- **MySQL 資料庫**: localhost:3307 (注意：使用 3307 端口以避免與本地 MySQL 衝突)

## 服務配置

### 資料庫服務 (database) - 首先啟動
- MySQL 8.0
- 端口映射: 3306:3306
- 數據持久化存儲
- 預設資料庫: myjudge
- 健康檢查：10秒間隔，最多重試5次

### 後端服務 (backend) - 依賴資料庫
- 基於 OpenJDK 17
- 端口映射: 8080:8080
- Spring Boot 應用程式 + Spring Boot Actuator
- 自動連接到資料庫容器
- 健康檢查：30秒間隔，最多重試5次
- **等待資料庫健康檢查通過後才啟動**

### 前端服務 (frontend) - 依賴後端
- 基於 Nginx Alpine
- 端口映射: 3000:80
- 支援 React Router
- 自動代理 API 請求到後端
- **等待後端健康檢查通過後才啟動**

## 資料庫配置

資料庫連接信息：
- **主機**: localhost (外部訪問) 或 database (容器內訪問)
- **端口**: 3306
- **資料庫名**: myjudge
- **用戶名**: myjudge_user
- **密碼**: myjudge_password
- **Root 密碼**: rootpassword

### Spring Boot 自動配置
後端應用程式已配置以下環境變數：
```
SPRING_DATASOURCE_URL=jdbc:mysql://database:3306/myjudge?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
SPRING_DATASOURCE_USERNAME=myjudge_user
SPRING_DATASOURCE_PASSWORD=myjudge_password
SPRING_JPA_HIBERNATE_DDL_AUTO=update
```

## 開發模式

### 按服務啟動（推薦用於開發）

```bash
# 1. 只啟動資料庫
docker-compose up database -d

# 2. 等待資料庫就緒，然後啟動後端
docker-compose up backend -d

# 3. 等待後端就緒，然後啟動前端
docker-compose up frontend -d
```

### 查看健康狀態

```bash
# 檢查所有服務健康狀態
docker-compose ps

# 檢查特定服務健康狀態
docker inspect myjudge-database --format='{{.State.Health.Status}}'
docker inspect myjudge-backend --format='{{.State.Health.Status}}'
docker inspect myjudge-frontend --format='{{.State.Health.Status}}'
```

## 管理命令

### 停止所有服務
```bash
docker-compose down
```

### 停止並清除所有數據
```bash
docker-compose down -v
```

### 重新構建特定服務
```bash
docker-compose build frontend
docker-compose build backend
```

### 進入容器
```bash
# 進入後端容器
docker-compose exec backend bash

# 進入前端容器
docker-compose exec frontend sh

# 進入資料庫容器
docker-compose exec database mysql -u root -p
```

## 故障排除

### 常見問題

1. **啟動順序問題**:
   ```bash
   # 如果服務啟動失敗，檢查依賴順序
   docker-compose logs database
   docker-compose logs backend
   ```

2. **資料庫連接失敗**:
   ```bash
   # 確認資料庫健康狀態
   docker-compose exec database mysqladmin ping -h localhost -u root -p
   
   # 測試資料庫連接
   docker-compose exec backend curl -f http://localhost:8080/actuator/health
   ```

3. **端口衝突**:
   ```bash
   # 檢查端口使用情況
   netstat -tulpn | grep :3000
   netstat -tulpn | grep :8080
   netstat -tulpn | grep :3306
   ```

4. **健康檢查失敗**:
   ```bash
   # 查看詳細健康檢查日誌
   docker inspect myjudge-database --format='{{json .State.Health}}'
   docker inspect myjudge-backend --format='{{json .State.Health}}'
   ```

### 重置環境

```bash
# 完全清理並重新開始
docker-compose down -v
docker system prune -f
docker-compose up --build -d
```

## 生產環境注意事項

1. **安全性**:
   - 修改資料庫密碼
   - 配置 HTTPS
   - 設置防火牆規則
   - 關閉不必要的端口

2. **性能優化**:
   - 調整 JVM 參數（在 docker-compose.yaml 中添加 JAVA_OPTS）
   - 配置資料庫連接池
   - 設置 Nginx 緩存和壓縮

3. **監控**:
   - Spring Boot Actuator 已啟用
   - 可通過 `/actuator/health` 監控後端狀態
   - 建議添加日誌收集系統

## 健康檢查端點

- **資料庫**: `mysqladmin ping`
- **後端**: `http://localhost:8080/actuator/health`
- **前端**: `http://localhost:80`

這些端點用於 Docker 的健康檢查機制，確保服務正常運行。 