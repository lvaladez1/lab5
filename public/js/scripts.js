// Event listeners
let authorLinks = document.querySelectorAll('a');

for (authorLink of authorLinks) {
    authorLink.addEventListener('click', getAuthorInfo);
}

async function getAuthorInfo() {
    const myModal = new bootstrap.Modal(document.getElementById('authorModal'));
    myModal.show();
    let url = `/api/author/${this.id}`;
    let response = await fetch(url);
    let data = await response.json();
    // console.log(data);
    let authorInfo = document.querySelector('#authorInfo');
    authorInfo.innerHTML = `<h1> ${data[0].firstName}
                                 ${data[0].lastName} </h1>`;
    authorInfo.innerHTML += `<div style='display: flex; align-items: center; gap: 20px;'> 
                                <img src='${data[0].portrait}' width='200'> 
                                <div style='display: flex; flex-direction: column;'>
                                    <div>
                                        <strong>Profession: </strong> ${data[0].profession}<br>
                                    </div>
                                    <div>
                                        <strong>Country: </strong> ${data[0].country}<br><br>
                                    </div>
                                    <div> 
                                        <strong>DOB: </strong> ${data[0].dob.split('T')[0]}<br>
                                    </div>
                                    <div>
                                        <strong>DOD: </strong> ${data[0].dod.split('T')[0]}<br>
                                    </div>
                                </div>
                            </div>`;
    authorInfo.innerHTML += `<hr>`;
    authorInfo.innerHTML += `<p> ${data[0].biography}</p>`;
    
}