const stars = document.querySelectorAll('.star');
const output = document.getElementById('rating-output');
let currentRating = 0;

stars.forEach(star => {
    star.addEventListener('mouseover', function() {
        const value = this.getAttribute('data-value');
        highlightStars(value);
    });
    star.addEventListener('mouseout', function() {
        highlightStars(currentRating);
    });
    star.addEventListener('click', function() {
        currentRating = this.getAttribute('data-value');
        output.innerHTML = `Bạn đã đánh giá ${currentRating} sao`;
        highlightStars(currentRating);
    });
});

function highlightStars(value) {
    stars.forEach(star => {
        if (star.getAttribute('data-value') <= value) {
            star.classList.add('selected');
        } else {
            star.classList.remove('selected');
        }
    });
}