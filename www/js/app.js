document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('incidentForm');
  const incidentList = document.getElementById('incidentList');
  const filter = document.getElementById('filter');

  // Load saved incidents on page load
  displayIncidents();

  // Handle form submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(successCallback, errorCallback);
    } else {
      alert("Geolocation is not supported by your device.");
    }
  });

  // Success callback for geolocation
  function successCallback(position) {
    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;

    // Get form values
    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const category = document.getElementById('category').value;
    const photoInput = document.getElementById('photo');

    // Handle image upload (convert to Base64 for storage)
    const reader = new FileReader();
    if (photoInput.files[0]) {
      reader.readAsDataURL(photoInput.files[0]);
      reader.onloadend = function () {
        saveIncident(title, description, category, reader.result, latitude, longitude);
      };
    } else {
      saveIncident(title, description, category, null, latitude, longitude);
    }
  }

  // Error callback for geolocation
  function errorCallback(error) {
    alert("Unable to retrieve location. Please allow location access and try again.");
    console.error(error);
  }

  // Save incident
  function saveIncident(title, description, category, image, lat, lon) {
    const newIncident = {
      id: Date.now(),
      title,
      description,
      category,
      image,
      location: { lat, lon },
      date: new Date().toLocaleString()
    };

    let incidents = JSON.parse(localStorage.getItem('incidents')) || [];
    incidents.push(newIncident);
    localStorage.setItem('incidents', JSON.stringify(incidents));

    alert(`✅ Incident submitted successfully!\nLocation: ${lat}, ${lon}`);
    form.reset();
    displayIncidents();
  }

  // Display incidents
  function displayIncidents() {
    const incidents = JSON.parse(localStorage.getItem('incidents')) || [];
    const selectedCategory = filter?.value || 'All';
    incidentList.innerHTML = '';

    const filteredIncidents = selectedCategory === 'All'
      ? incidents
      : incidents.filter(i => i.category === selectedCategory);

    if (filteredIncidents.length === 0) {
      incidentList.innerHTML = '<p>No incidents reported yet.</p>';
      return;
    }

    filteredIncidents.reverse().forEach((incident) => {
      const div = document.createElement('div');
      div.classList.add('incident-card');
      div.innerHTML = `
        <h3>${incident.title}</h3>
        <p><strong>Category:</strong> ${incident.category}</p>
        <p>${incident.description}</p>
        ${incident.image ? `<img src="${incident.image}" alt="Incident Photo">` : ''}
        <p><strong>Location:</strong> ${incident.location.lat.toFixed(4)}, ${incident.location.lon.toFixed(4)}</p>
        <p><em>${incident.date}</em></p>
        <hr>
      `;
      incidentList.appendChild(div);
    });
  }

  // Filter functionality
  if (filter) {
    filter.addEventListener('change', displayIncidents);
  }
});
