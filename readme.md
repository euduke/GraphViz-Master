# 🔷 DSA Graph Master  
### Interactive Graph Visualizer & Algorithm Playground

DSA Graph Master là một công cụ trực quan hỗ trợ học và mô phỏng các thuật toán trên đồ thị.  
Ứng dụng cho phép người dùng tự do tạo node, cạnh, chỉnh sửa trọng số, chạy thuật toán và quan sát quá trình hoạt động trực tiếp ngay trên trình duyệt.

---


<p align="center">
  <img src="assets/img/preview.jpg" width="750" alt="Preview">
</p>

---

## 🚀 Demo
*(Có thể publish thông qua GitHub Pages)*  
https://<username>.github.io/<repository>/

---

## 🎯 Giới thiệu

Mục tiêu của dự án là mang lại một **trải nghiệm trực quan – đơn giản – dễ học** cho sinh viên, giảng viên và lập trình viên khi tìm hiểu:

- Duyệt đồ thị (BFS / DFS)  
- Đường đi ngắn nhất  
- Cây khung nhỏ nhất  
- Chu trình Euler – Hamilton  
- Luồng cực đại  
- Các tính chất của đồ thị  

Ứng dụng chạy hoàn toàn trên **HTML + CSS + JavaScript**, không yêu cầu backend hay cài đặt môi trường phức tạp.

---

## ✨ Tính năng

### 🖱️ Vẽ và tương tác trực tiếp
- Click tạo node  
- Click hai node để tạo cạnh  
- Tuỳ chọn trọng số và cạnh có hướng  
- Kéo node để di chuyển  
- Zoom bằng scroll, pan bằng chuột phải  
- Undo bằng `Ctrl + Z`  

### 📊 Xem dữ liệu đồ thị
- Ma trận kề  
- Danh sách cạnh  
- Danh sách kề chi tiết  

### 🔥 Thuật toán hỗ trợ
#### Duyệt đồ thị
- BFS  
- DFS  

#### Đường đi ngắn nhất
- Dijkstra  
- Bellman–Ford  

#### Cây khung nhỏ nhất (MST)
- Prim  
- Kruskal  

#### Chu trình
- Euler Check  
- Fleury  
- Hierholzer  
- Hamilton Cycle  

#### Các thuật toán khác
- Max Flow (Ford–Fulkerson)  
- Bipartite Check  

Tất cả đều đi kèm hiệu ứng highlight trực quan để quan sát từng bước.

---

## 🗂️ Cấu trúc thư mục

TSP/
│
├── index.html
├── assets/
│ ├── css/
│ │ └── style.css
│ └── js/
│ ├── graph.js
│ ├── ui.js
│ ├── dialogs.js
│ └── main.js


- `graph.js` — xử lý logic đồ thị & các thuật toán  
- `ui.js` — vẽ canvas, tương tác người dùng  
- `dialogs.js` — các hộp thoại (nhập cạnh, xem dữ liệu…)  
- `main.js` — kết nối giao diện với thuật toán  

---

## ⚙️ Hướng dẫn chạy

### ✔ Chạy trực tiếp
Chỉ cần mở:


Project chạy ngay trên trình duyệt.

---

### ✔ Chạy bằng Live Server (khuyến nghị)
1. Mở project bằng VS Code  
2. Cài **Live Server**  
3. Chuột phải → *Open with Live Server*  
4. Truy cập:  
http://localhost:5500/


---

## 🎨 Roadmap
- Thêm chế độ dark / light  
- Export ảnh (PNG / SVG)  
- Force-directed layout (tự động sắp xếp node)  
- Điều chỉnh tốc độ animation  
- Thuật toán A*  

---

## 🧾 License
MIT License — bạn có toàn quyền sử dụng, chỉnh sửa và phân phối.

---

## 🙌 Đóng góp

Mọi đóng góp đều được chào đón.  
Bạn có thể mở *issue* báo lỗi hoặc *pull request* để cải tiến project.

Nếu thấy dự án hữu ích, hãy ⭐ star repo để ủng hộ!

