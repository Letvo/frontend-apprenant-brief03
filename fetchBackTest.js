fetch('http://localhost:3000/virus')
.then(resp => resp.json())
.then(data => console.log(data));