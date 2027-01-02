# IELTS class

Sổ lớp tiếng Anh cho **một cô, một trò**: lịch học, nội dung bài, bài tập về nhà, chấm điểm. Mỗi người vào bằng một link riêng, không cần tài khoản.

## Cách hoạt động

| Phần | Ở đâu |
|---|---|
| Giao diện | `public/` (HTML, CSS, JS thuần, không cần build) |
| API | `api/` (Vercel Functions) |
| Luật của lớp: ai xem, ai sửa được gì | `lib/class.js` |
| Dữ liệu và file | Vercel Blob riêng tư: `data/class.json` và `files/` |

- `/vao/<mã>` nhớ người dùng bằng cookie rồi chuyển về trang chính.
- Cô soạn bài, giao bài, chấm điểm. Trò đổi lịch và làm bài. Đáp án chỉ gửi cho trò sau khi có điểm.
- Nếu link bị lộ, vào **Tài khoản** để tạo link mới. Link cũ hết hiệu lực ngay.

## Chạy trên máy

Cần Node 22.

```bash
npm install
npm run dev    # in ra link của cô và của trò, dữ liệu nằm trong .data/
npm test
```

## Biến môi trường trên Vercel

| Biến | Ý nghĩa |
|---|---|
| `TEACHER_KEY`, `STUDENT_KEY` | Mã trong link ban đầu, 20–100 ký tự chữ, số, `_`, `-` |
| `BLOB_READ_WRITE_TOKEN` hoặc `BLOB_STORE_ID` | Tự có khi nối Blob store **riêng tư** với project |
| `CLASS_CODE` | Bật màn hình chọn vai, mỗi máy nhập mã lớp một lần |
| `OPEN_ENTRY` | `1`: chọn vai không cần mã, **ai mở trang cũng vào được cả vai cô giáo** |
| `SEED` | Tùy chọn: JSON dữ liệu ban đầu, chỉ dùng khi kho còn trống |

Không đưa các giá trị này vào repo.

## Hạn mức gói Hobby

Vercel Blob miễn phí 10.000 lượt đọc và 2.000 lượt ghi mỗi tháng; vượt thì bị khóa 30 ngày.
Vì vậy trang chỉ hỏi dữ liệu mới khi đang được dùng (tối đa mỗi phút một lần), và bài đang làm được giữ trên máy, gửi lên khi ngừng gõ 20 giây.

## Sao lưu

Vercel → Storage → chọn store → tải `data/class.json`.

## Chấm bài luyện Writing bằng AI

Nút **Chấm bài** trong mục Luyện tập gọi `api/grade.js`, dùng Vercel AI Gateway với OIDC của project nên không cần khóa. Cần thêm thẻ ở trang AI Gateway của team thì Vercel mới cho gọi.

- `GRADE_MODEL`: mô hình chấm, mặc định `anthropic/claude-sonnet-5.6`.
- `GRADE_LIMIT`: số lượt chấm mỗi ngày của cả lớp, mặc định 10.
