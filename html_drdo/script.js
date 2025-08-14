// script.js
const toggleBtn = document.getElementById("menu-toggle");
const sidebar = document.getElementById("sidebar");

toggleBtn.addEventListener("click", () => {
  sidebar.classList.toggle("hidden");
});
// static/js/script.js

function sendControl(device, action) {
  fetch(`http://localhost:5000/control/${device}/${action}`, {
    method: 'POST',
  })
    .then((res) => {
      if (!res.ok) throw new Error('Network response was not ok');
      return res.text();
    })
    .then((data) => {
      alert(`${device.toUpperCase()} turned ${action.toUpperCase()} successfully.`);
    })
    .catch((error) => {
      console.error('Error:', error);
      alert('Failed to control the device.');
    });
}
