# Đóng gói NétViệt (Windows · macOS · Android) qua GitHub Actions

Repo đã được cấu hình sẵn để tự động đóng gói cho cả **3 nền tảng** mỗi khi bạn đẩy code lên nhánh `main` hoặc chạy thủ công trong tab **Actions**.

## 1. Các bản build được tạo tự động
| Nền tảng | Định dạng đầu ra | Artifact |
| --- | --- | --- |
| **Windows** | `NetViet-Setup-1.0.0-x64.exe` (cài đặt) & `NetViet-Portable-1.0.0-x64.exe` (chạy ngay) | `NetViet-Windows` |
| **macOS** | `NetViet-1.0.0-arm64.dmg/.zip` (Apple Silicon) & `x64.dmg/.zip` (Intel) | `NetViet-macOS` |
| **Android** | `NetViet-Android-debug.apk` (cài trực tiếp trên điện thoại) | `NetViet-Android` |

Tất cả đều tự động dùng chung bộ icon **Office Blue** từ `public/favicon.svg` và `public/logo.svg`.

## 2. Cách chạy trên GitHub
1. Đẩy code lên GitHub bằng nút **GitHub** ngay trong khung chat.
2. Vào repo trên GitHub → tab **Actions** → chọn workflow **Build NetViet (Windows, macOS, Android)**.
3. Sau khi 3 job chạy xong, cuộn xuống mục **Artifacts** để tải file cài đặt cho Windows, macOS và Android.

## 3. Tạo bản Release tự động
Đẩy một tag phiên bản (ví dụ `v1.0.0`):
```bash
git tag v1.0.0
git push origin v1.0.0
```
GitHub Actions sẽ tự động tạo trang **Releases** và đính kèm sẵn toàn bộ `.exe`, `.dmg`, `.zip` và `.apk`.
