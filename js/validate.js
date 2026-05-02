/**
 * Hàm này dùng để xác thực thông tin đặt hàng.
 * @param {string} name - Tên của khách hàng.
 * @param {string} address - Địa chỉ nhận hàng.
 * @returns {boolean} - Trả về true nếu thông tin hợp lệ, ngược lại trả về false.
 */
function validateOrder(name, address) {
    if (name === '' || address === '') {
        showInfoMessage('Lỗi thông tin', 'Vui lòng nhập đầy đủ Họ tên và Địa chỉ.');
        return false;
    }
    return true;
}