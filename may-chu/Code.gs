/**
 * Máy chủ ghi điểm cho trang "Ôn tập công chứng" (Google Apps Script gắn với 1 Google Sheet).
 * Trang tính "KyDat": mỗi dòng là 1 kỳ kiểm tra đạt, tức dự đủ 02 bài, Bài 1 đúng từ 50% và Bài 2 đúng từ 70%
 * (khoản 1 Điều 30 Thông tư 06/2025/TT-BTP, sửa đổi bởi Thông tư 17/2026/TT-BTP). Xóa dòng nào thì bảng xếp hạng bớt kỳ đó.
 */
const CAU_KY = 40;   // số câu mỗi bài, phải giống số trong index.html
const COT = ['Thời gian', 'Tên', 'Bài 1 đúng', 'Bài 1 số câu', 'Bài 2 đúng', 'Bài 2 số câu', 'Mã kỳ', 'Mã máy'];

function doGet() { return tra_({ok: true, ds: xepHang_()}); }

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return tra_({ok: false, loi: 'Dữ liệu không đọc được'}); }
  const ten = String(d.ten || '').normalize('NFC').trim().replace(/\s+/g, ' ');
  const ma = String(d.ma || ''), may = String(d.may || '');
  const [ok1, tot1, ok2, tot2] = [d.ok1, d.tot1, d.ok2, d.tot2].map(Number);
  const dung = (ok, tot, tyLe) => Number.isInteger(ok) && tot === CAU_KY && ok >= 0 && ok <= tot && ok / tot >= tyLe;
  const hopLe = ten.length >= 2 && ten.length <= 30 && /^[\p{L}\p{M}\p{N} ._-]+$/u.test(ten) && /\p{L}/u.test(ten)
    && /^[a-z0-9]{8,40}$/.test(ma) && /^[a-z0-9]{8,40}$/.test(may) && dung(ok1, tot1, 0.5) && dung(ok2, tot2, 0.7);
  if (!hopLe) return tra_({ok: true, tinh: false, ds: xepHang_()});   // không tính, nhưng không bắt trang gửi lại

  const khoa = LockService.getScriptLock();
  if (!khoa.tryLock(15000)) return tra_({ok: false, loi: 'Máy chủ đang bận'});
  try {
    const s = trang_(), v = s.getDataRange().getValues().slice(1), nay = Date.now();
    const trung = v.some(r => String(r[6]) === ma);
    // chống gửi dồn: mỗi máy tối đa 10 kỳ đạt trong 24 giờ
    const nhieu = v.filter(r => String(r[7]) === may && nay - new Date(r[0]).getTime() < 864e5).length >= 10;
    if (!trung && !nhieu) {
      const hang = s.getLastRow() + 1;
      s.getRange(hang, 2, 1, 7).setNumberFormats([['@', '0', '0', '0', '0', '@', '@']]);
      s.getRange(hang, 1, 1, 8).setValues([[new Date(), ten, ok1, tot1, ok2, tot2, ma, may]]);
      SpreadsheetApp.flush();
    }
    return tra_({ok: true, tinh: !trung && !nhieu, ds: xepHang_()});
  } finally { khoa.releaseLock(); }
}

function xepHang_() {
  const m = {};
  trang_().getDataRange().getValues().slice(1).forEach(r => {
    const k = khoaTen_(r[1]);
    if (!k) return;
    const x = m[k] = m[k] || {ten: String(r[1]), dat: 0, luc: 0};
    x.dat++;
    x.luc = Math.max(x.luc, new Date(r[0]).getTime() || 0);
  });
  // nhiều kỳ đạt hơn xếp trên; bằng nhau thì ai tới mốc đó trước xếp trên
  return Object.values(m).sort((a, b) => b.dat - a.dat || a.luc - b.luc).slice(0, 200).map(x => ({ten: x.ten, dat: x.dat}));
}

function khoaTen_(t) { return String(t).normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi'); }
function trang_() {
  const f = SpreadsheetApp.getActiveSpreadsheet();
  let s = f.getSheetByName('KyDat');
  if (!s) { s = f.insertSheet('KyDat'); s.appendRow(COT); s.setFrozenRows(1); }
  return s;
}
function tra_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
