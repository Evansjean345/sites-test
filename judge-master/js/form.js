document.getElementById("contactForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const subject = document.getElementById("subject").value;
  const message = document.getElementById("message").value;

  const data = { email, subject, message };

  try {
    const res = await fetch("http://localhost:3000/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();
    if (result.success) {
      alert("✅ Message envoyé avec succès !");
      e.target.reset();
    } else {
      alert("❌ Erreur : " + result.error);
    }
  } catch (err) {
    console.error(err);
    alert("Erreur de connexion au serveur.");
  }
});
