let cartItems = [];

// --- LOGIC TRANG WEB ---
// Đồng hồ đếm ngược
let timeLeft = 60; // 60 giây
let countdown = setInterval(() => {
  if (timeLeft > 0) {
    document.getElementById("timer").innerText = "Flash sale giảm 30% còn: " + timeLeft + "s";
    timeLeft--;
  } else {
    document.getElementById("timer").innerText = "Flash sale đã kết thúc!";
    clearInterval(countdown);
  }
}, 1000);

// Định vị địa lý
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(pos => {
    const { latitude, longitude } = pos.coords;
    document.getElementById("location").innerText = "Vị trí của bạn: " + latitude.toFixed(2) + ", " + longitude.toFixed(2);
  }, () => {
    // Xử lý khi người dùng từ chối cấp quyền
    document.getElementById("location").innerText = "Không thể xác định vị trí.";
  });
}

// --- LOGIC MODAL ---
let currentSplideInstance = null; // Để lưu trữ Splide instance

function highlight(element) {
    element.style.borderColor = '#00ffff';
    element.style.boxShadow = '0 0 15px #00ffff';
}

function unhighlight(element) {
    element.style.borderColor = '#ccc';
    element.style.boxShadow = 'none';
}

function showProductModal(name, description, price, imageUrls) {
  const modalProductName = document.getElementById("modalProductName");
  const modalProductDescription = document.getElementById("modalProductDescription");
  const modalProductPrice = document.getElementById("modalProductPrice");
  const modalImageContainer = document.getElementById("modalImageContainer");
  const modalAddToCartButton = document.getElementById("modalAddToCartButton");

  modalProductName.innerText = name;
  modalProductDescription.innerText = description;
  modalProductPrice.innerText = "Giá: " + price;

  modalAddToCartButton.onclick = () => {
    const products = document.querySelectorAll('.product');
    const productDiv = Array.from(products).find(p => p.querySelector('h3').innerText === name);
    if (productDiv) {
      addToCart(productDiv.querySelector('button'));
    }
    closeModal('productModal');
  };

  modalImageContainer.innerHTML = '';
  imageUrls.forEach(url => {
    const li = document.createElement('li');
    li.classList.add('splide__slide');
    const img = document.createElement('img');
    img.src = url;
    li.appendChild(img);
    modalImageContainer.appendChild(li);
  });

  if (currentSplideInstance) {
    currentSplideInstance.destroy(true);
  }
  currentSplideInstance = new Splide('#modalImageSlider', {
    type: 'loop', perPage: 1, arrows: true, pagination: true,
  });
  currentSplideInstance.mount();

  document.getElementById("productModal").style.display = "flex";
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.style.display = "none";
}

window.onclick = function(event) {
  const modals = document.getElementsByClassName('modal');
  for (let i = 0; i < modals.length; i++) {
    if (event.target == modals[i]) {
      modals[i].style.display = "none";
    }
  }
}

function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if(modal) modal.style.display = 'flex';
}

function showInfoMessage(title, text) {
    document.getElementById('infoMessageTitle').innerText = title;
    document.getElementById('infoMessageText').innerText = text;
    showModal('infoMessageModal');
}

// --- LOGIC GIỎ HÀNG VÀ THANH TOÁN ---
function addToCart(button) {
  const productDiv = button.parentElement;
  const name = productDiv.querySelector('h3').innerText;
  const priceString = productDiv.querySelector('p').innerText.replace('Giá: ', '').replace('đ', '').replace(/\./g, '');
  const price = parseInt(priceString);
  const image = productDiv.querySelector('img').src;

  const existingItem = cartItems.find(item => item.name === name);

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cartItems.push({ name, price, image, quantity: 1 });
  }

  updateCartDisplay();
  const successModal = document.getElementById('addToCartSuccessModal');
  if (successModal) {
      closeModal(successModal.id);
      setTimeout(() => showModal(successModal.id), 10);
  }
}

function removeFromCart(name) {
  cartItems = cartItems.filter(item => item.name !== name);
  updateCartDisplay();
}

function updateQuantity(name, newQuantity) {
  const item = cartItems.find(item => item.name === name);
  if (item) {
    item.quantity = Math.max(1, newQuantity);
  }
  updateCartDisplay();
}

function updateCartDisplay() {
  const cartDiv = document.getElementById('cart');
  if (!cartDiv) return;

  if (cartItems.length === 0) {
    cartDiv.innerHTML = '<h3>Giỏ hàng của bạn đang trống</h3>';
    return;
  }

  let total = 0;
  let tableHTML = `
      <h2>Giỏ hàng của bạn</h2>
      <table class="cart-table">
          <thead>
              <tr>
                  <th>Hình ảnh</th>
                  <th>Tên sản phẩm</th>
                  <th>Số lượng</th>
                  <th>Đơn giá</th>
                  <th>Thành tiền</th>
                  <th>Xóa</th>
              </tr>
          </thead>
          <tbody>
  `;
  cartItems.forEach(item => {
    const subtotal = item.price * item.quantity;
    total += subtotal;
    tableHTML += `
          <tr>
              <td><img src="${item.image}" alt="${item.name}" width="50"></td>
              <td>${item.name}</td>
              <td>
                  <input type="number" value="${item.quantity}" min="1" onchange="updateQuantity('${item.name}', this.valueAsNumber)">
              </td>
              <td>${item.price.toLocaleString('vi-VN')}đ</td>
              <td>${subtotal.toLocaleString('vi-VN')}đ</td>
              <td><button class="remove-btn" onclick="removeFromCart('${item.name}')">Xóa</button></td>
          </tr>
      `;
  });
  tableHTML += `
          </tbody>
          <tfoot>
              <tr>
                  <td colspan="4" style="text-align: right; font-weight: bold;">Tổng cộng:</td>
                  <td colspan="2" style="font-weight: bold;">${total.toLocaleString('vi-VN')}đ</td>
              </tr>
          </tfoot>
      </table>
  `;
  cartDiv.innerHTML = tableHTML;

  // THÊM NÚT THANH TOÁN NẾU GIỎ HÀNG CÓ SẢN PHẨM
  if (cartItems.length > 0) {
      const checkoutButton = document.createElement('button');
      checkoutButton.innerText = 'Tiến hành thanh toán';
      checkoutButton.className = 'checkout-btn';
      checkoutButton.onclick = showCheckoutModal;
      cartDiv.appendChild(checkoutButton);
  }
}

// HIỂN THỊ MODAL THANH TOÁN
function showCheckoutModal() {
    const summaryDiv = document.getElementById('checkoutItemsSummary');
    const totalSpan = document.getElementById('checkoutTotal');
    if (!summaryDiv || !totalSpan) return;

    // Tính tổng tiền
    let total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalSpan.innerText = total.toLocaleString('vi-VN') + 'đ';

    // Tạo danh sách sản phẩm trong modal
    let summaryHTML = '<ul>';
    cartItems.forEach(item => {
        summaryHTML += `<li>${item.name} (x${item.quantity})</li>`;
    });
    summaryHTML += '</ul>';
    
    summaryDiv.innerHTML = summaryHTML;
    showModal('checkoutModal');
}

// XỬ LÝ ĐẶT HÀNG (đã được sửa đổi để sử dụng hàm xác thực từ validate.js)
function processOrder() {
    const name = document.getElementById('checkoutName').value.trim();
    const address = document.getElementById('checkoutAddress').value.trim();

    // Gọi hàm xác thực từ validate.js
    if (!validateOrder(name, address)) {
        return; // Dừng lại nếu xác thực thất bại
    }
    
    let total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Lấy thông tin cho modal xác nhận
    const orderConfirmName = document.getElementById("orderConfirmName");
    const orderConfirmAddress = document.getElementById("orderConfirmAddress");
    const orderConfirmItems = document.getElementById("orderConfirmItems");
    const orderConfirmTotal = document.getElementById("orderConfirmTotal");

    orderConfirmName.innerText = name;
    orderConfirmAddress.innerText = address;
    orderConfirmItems.innerText = cartItems.map(item => `${item.name} (x${item.quantity})`).join(", ");
    orderConfirmTotal.innerText = total.toLocaleString('vi-VN') + 'đ';

    // Đóng modal thanh toán và hiển thị modal thành công
    closeModal('checkoutModal');
    showModal('orderConfirmationModal');

    // Xóa giỏ hàng và cập nhật giao diện
    cartItems = [];
    updateCartDisplay();
    
    // Xóa thông tin đã nhập trong modal thanh toán
    document.getElementById('checkoutName').value = '';
    document.getElementById('checkoutAddress').value = '';
}