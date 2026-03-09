const API = "http://localhost:5004/api";


const signupForm = document.getElementById("signupForm");

if (signupForm) {

signupForm.addEventListener("submit", async (e) => {

e.preventDefault();

const name = document.getElementById("name").value;
const email = document.getElementById("email").value;
const password = document.getElementById("password").value;

const res = await fetch(`${API}/auth/signup`, {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ name, email, password })
});

const data = await res.json();

alert(data.message);

window.location.href = "login.html";

});
}


const loginForm = document.getElementById("loginForm");

if (loginForm) {

loginForm.addEventListener("submit", async (e) => {

e.preventDefault();

const email = document.getElementById("loginEmail").value;
const password = document.getElementById("loginPassword").value;

const res = await fetch(`${API}/auth/login`, {

method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ email, password })

});

const data = await res.json();

localStorage.setItem("token", data.token);

window.location.href = "dashboard.html";

});
}


const qrForm = document.getElementById("qrForm");

if (qrForm) {
	qrForm.addEventListener("submit", async (e) => {
		e.preventDefault();
		const text = document.getElementById("qrText").value;
		const type = document.getElementById("qrType").value;
		const expiry = document.getElementById("qrExpiry").value;
		const password = document.getElementById("qrPassword").value;
		const oneTime = document.getElementById("qrOneTime").checked;
		const token = localStorage.getItem("token");
		const res = await fetch(`${API}/qr/generate`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: token
			},
			body: JSON.stringify({
				data: text,
				type: type,
				expiresAt: expiry || undefined,
				password: password || undefined,
				oneTime: oneTime
			})
		});
		const data = await res.json();
		document.getElementById("qrResult").innerHTML =
			`<img src="${data.qrImage}" width="200"/><br>
			<b>Short Link:</b> <a href="/r/${data.shortId}" target="_blank">/r/${data.shortId}</a>`;
		loadQR();
	});
}



async function loadQR() {
	const token = localStorage.getItem("token");
	if (!token) {
		window.location.href = "login.html";
		return;
	}

	try {
		const res = await fetch(`${API}/qr/myqrs`, {
			headers: { Authorization: token }
		});
		const data = await res.json();
		const container = document.getElementById("qrList");
		if (!container) return;
		container.innerHTML = "";
		data.forEach(qr => {
			container.innerHTML += `
				<div style="border:1px solid #ccc;padding:10px;margin-bottom:10px;">
					<p><b>Data:</b> ${qr.data}</p>
					<img src="${qr.qrImage}" width="150"/><br>
					<b>Short Link:</b> <a href="/r/${qr.shortId}" target="_blank">/r/${qr.shortId}</a><br>
					<b>Scan Count:</b> ${qr.scanCount || 0}<br>
					${qr.expiresAt ? `<b>Expires:</b> ${new Date(qr.expiresAt).toLocaleString()}<br>` : ""}
					${qr.password ? `<b>Password Protected</b><br>` : ""}
					${qr.oneTime ? `<b>One-Time QR</b><br>` : ""}
					${qr.used ? `<b>Status:</b> Used<br>` : ""}
				</div>
			`;
		});
	} catch (err) {

		window.location.href = "login.html";
	}
}

if (window.location.pathname.endsWith("dashboard.html")) {
	loadQR();
}


function logout() {

localStorage.removeItem("token");

window.location.href = "login.html";

}