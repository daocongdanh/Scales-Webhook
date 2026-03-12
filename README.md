# Scales Watcher

Ứng dụng lắng nghe **một file** và **một folder**:
- **File**: khi có chỉnh sửa/cập nhật → đọc **dòng cuối cùng**.
- **Folder**: khi có **ảnh mới** (jpg, png, gif, …) → lấy đường dẫn ảnh đó.
- **Khi đủ cả hai** (vừa có ảnh mới, vừa có cập nhật file) → log ra (cửa sổ app + console).

Chạy được bằng file EXE, **không cần cài Node.js** trên máy.

## Chạy khi đang dev (cần Node)

**Lần đầu cài:** Nếu báo lỗi "Electron failed to install correctly" hoặc EBUSY:

1. **Đóng Cursor/VS Code** (để tránh khóa file).
2. Mở **PowerShell** hoặc **CMD** (không mở từ trong IDE).
3. Chạy:

```bash
cd C:\Users\daodu\Desktop\Scales
rmdir /s /q node_modules
npm install
npm start
```

Nếu vẫn lỗi, thử mở PowerShell **Chạy với quyền quản trị** (Run as Administrator) rồi chạy lại các lệnh trên.

```bash
npm install
npm start
```

## Đóng gói thành EXE (portable, không cần cài)

```bash
npm install
npm run build
```

File EXE nằm trong thư mục `dist/`: **ScalesWatcher.exe**. Copy file này sang máy khác chạy trực tiếp, không cần cài môi trường.

## Cách dùng

1. Chạy **ScalesWatcher.exe** (hoặc `npm start` khi dev).
2. Ô **Đường dẫn file**: đường dẫn file cần lắng nghe (khi sửa sẽ lấy dòng cuối).
3. Ô **Đường dẫn folder**: đường dẫn folder cần lắng nghe (khi có ảnh mới sẽ lấy ảnh đó).
4. Bấm **Bắt đầu lắng nghe**.
5. Khi **cả hai** xảy ra (có ảnh mới trong folder và file vừa được cập nhật), app sẽ log ra dòng cuối của file và đường dẫn ảnh mới (trong giao diện và trong console nếu chạy từ terminal).
