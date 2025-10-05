
const baseUrl = "https://tarmeezacademy.com/api/v1"

//========= POST REQUEST ======//
/**
 * Navigates to the profile page of a clicked user.
 * @param {string} userId - The ID of the user.
 */
function userClicked(userId) {
    window.location = `profile.html?userid=${userId}`
}

/**
 * Opens the modal with the post's details for editing.
 * @param {string} ObjectPost - The encoded post object in string format.
 */
function editPostsBtnClicked(ObjectPost){
    let post = JSON.parse(decodeURIComponent(ObjectPost))

    document.getElementById("post-id-input").value = post.id
    document.getElementById("post-modal-title").innerHTML = "Edit Post"
    document.getElementById("post-title-input").value = post.title
    document.getElementById("post-body-input").value = post.body
    document.getElementById("post-modal-submit-btn").innerHTML = "Update"
    let postModal = new bootstrap.Modal(document.getElementById("create-post-modal"), {})
    postModal.toggle()
}

/**
 * Confirms the deletion of a post and handles the delete request.
 */
function deletePostsBtnClicked(ObjectPost) {
    let post = JSON.parse(decodeURIComponent(ObjectPost))

    document.getElementById("delete-post-id-input").value = post.id
    let postModal = new bootstrap.Modal(document.getElementById("delete-post-modal"), {})
    postModal.toggle()
}

function confirmDeltePostClicked(){
    const postId = document.getElementById("delete-post-id-input").value
    const url = `${baseUrl}/posts/${postId}`
    const token = localStorage.getItem("token")
    const headers = {
        "Content-Type": 'application/json',
        "authorization": `Bearer ${token}`
    }

    axios.delete(url, {
        headers: headers
    })
    .then(response => {

        const modal = document.getElementById("delete-post-modal")
        const modalInstance = bootstrap.Modal.getInstance(modal)
        modalInstance.hide()
        showSuccessAlert("the post Has Been Deleted Successfully","success")
        setupUI()
        location.reload()
    })
    .catch((error)=>{
        console.log(error)
        const message = error.response.message
        showSuccessAlert(message, "danger")
    })
    
}
//========= POST REQUEST ======//

/**
 * Redirects to the post detail page.
 * @param {string} id - The ID of the post.
 */
function postClicked(id) {
    window.location = `post.html?postId=${id}`
}

/**
 * Resets the form fields and opens the "Create a New Post" modal.
 */
function addBtnClicked() 
{
    document.getElementById("post-id-input").value = ""
    document.getElementById("post-image-input").value = ""
    document.getElementById("post-modal-title").innerHTML = "Create A New Post"
    document.getElementById("post-title-input").value = ""
    document.getElementById("post-body-input").value = ""
    document.getElementById("post-modal-submit-btn").innerHTML = "create"
    let postModal = new bootstrap.Modal(document.getElementById("create-post-modal"), {})
    postModal.toggle()
}

/**
 * Handles post creation and update functionality.
 * It uses FormData to send the post data, including title, body, and image.
 * If the post ID exists, it updates the post; otherwise, it creates a new post.
*/
function CreateNewPostClicked() {
    let postId = document.getElementById("post-id-input").value
    let isCreate = postId == null || postId == ""

    const title = document.getElementById("post-title-input").value 
    const body = document.getElementById("post-body-input").value
    const image = document.getElementById("post-image-input").files[0]
    const token = localStorage.getItem("token")

    let formData = new FormData()
    formData.append("body", body)    
    formData.append("title", title)    
    formData.append("image", image)

    let url = ``
    const headers = {
        "Content-Type": 'multipart/form-data',
        "authorization": `Bearer ${token}`
    }

    if(isCreate){
        url = `${baseUrl}/posts`
    }else{
        formData.append("_method", "put")
        url = `${baseUrl}/posts/${postId}`
    }
    toggleLoader(true)
    axios.post(url, formData, {
        headers: headers
    })
    .then(response => {
        const modal = document.getElementById("create-post-modal")
        const modalInstance = bootstrap.Modal.getInstance(modal)
        modalInstance.hide()
        showSuccessAlert("New Post Created successfully", "success")     
        getPosts()
    })
    .catch((error)=>{
        const message = error.response.data.message
        showSuccessAlert(message, "danger")
    })
    .finnally(()=> {
        toggleLoader(false)
    })

}

/**
 * Redirects to the user's profile page.
 * The user ID is passed as a query parameter in the URL.
 */
function profileClicked() {
    const user = getCurrentUser()
    const userid = user.id
    window.location = `profile.html?userid=${userid}`
}


/**
 * Sets up the UI based on the login state of the user.
 * It toggles visibility for the login and logout buttons, 
 * and updates the navigation bar with user info if logged in.
 */
function setupUI() {
        
    const token = localStorage.getItem("token")
    
    const logindiv = document.getElementById("login-div")
    const logoutdiv = document.getElementById("logout-div")

    const addbtn = document.getElementById("add-btn")

    if (token === null){
        if (addbtn != null){
            addbtn.style.setProperty("display", "none", "important")
        }
        logindiv.style.setProperty("display", "flex", "important")
        logoutdiv.style.setProperty("display", "none", "important")
    }else{
        if(addbtn != null) {
            addbtn.style.setProperty("display", "block", "important")
        }
        logindiv.style.setProperty("display", "none", "important")
        logoutdiv.style.setProperty("display", "flex", "important")
        const user = getCurrentUser()
        document.getElementById("nav-username").innerHTML = user.username
        document.getElementById("nav-user-image").src = imageChecked(user.profile_image)
    }
}

/**
 * Handles the login process when the login button is clicked.
 * Collects user input, sends a POST request with the login credentials, 
 * and updates the UI based on the response.
 */
function loginBtnClicked() {
    const username = document.getElementById("username-input").value 
    const password = document.getElementById("password-input").value
    
    const params = {
        "username": username,
        "password": password
    }
    
    const url = `${baseUrl}/login`
    toggleLoader(true)
    axios.post(url, params)
    .then(response => {
        localStorage.setItem("token", response.data.token)
        localStorage.setItem("user", JSON.stringify(response.data.user))
        
        const modal = document.getElementById("login-modal")
        const modalInstance = bootstrap.Modal.getInstance(modal)
        modalInstance.hide()

        showSuccessAlert("log in successfully","success")
        setupUI()

    })
    .catch((error)=>{
        const message = error.response.data.message
        showSuccessAlert(message, "danger")
    })
    .finnally(()=> {
        toggleLoader(false)
    })
}

/**
 * Handles the registration process when the register button is clicked.
 * Collects user input, sends a POST request with the registration data, 
 * and updates the UI based on the response.
 */
function RegisterBtnClicked() {
    const image = document.getElementById("register-image-input").files[0]
    const name = document.getElementById("register-name-input").value 
    const username = document.getElementById("register-username-input").value 
    const password = document.getElementById("register-password-input").value

    let formdata = new FormData()
    formdata.append("username", username)
    formdata.append("password", password)
    formdata.append("image", image)
    formdata.append("name", name)
    
    const url = `${baseUrl}/register`
    const headers = {
        "Content-Type":"multipart/form-data"
    }
    toggleLoader(true)
    axios.post(url, formdata, {
        headers: headers
    })
    .then(response => {
        console.log(response.data)
        localStorage.setItem("token", response.data.token)
        localStorage.setItem("user", JSON.stringify(response.data.user))
        
        const modal = document.getElementById("register-modal")
        const modalInstance = bootstrap.Modal.getInstance(modal)
        modalInstance.hide()

        showSuccessAlert("Register successfully","success")
        setupUI()
        

    })
    .catch((error)=>{
        const message = error.response.data.message
        showSuccessAlert(message, "danger")
    })
    .finnally(()=> {
        toggleLoader(false)
    })
}

/**
 * Logs the user out by removing the token and user information from localStorage.
 * Displays a success alert confirming the logout, then updates the UI.
 */
function logout() {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    showSuccessAlert("log out successfully", "success")
    setupUI()
}

/**
 * Displays an alert with the given message and alert type.
 * @param {string} message - The message to display in the alert.
 * @param {string} type - The type of the alert (e.g., 'success', 'danger').
 */
function showSuccessAlert(message, type) {
    const alertPlaceholder = document.getElementById('success-alert')
    const Alert = (message, type) => {
        const wrapper = document.createElement('div')
        wrapper.innerHTML = [
            `<div class="alert alert-${type} alert-dismissible" role="alert">`,
            `   <div>${message}</div>`,
            '   <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>',
            '</div>'
        ].join('')

        alertPlaceholder.append(wrapper)
    }
    
    
    Alert(message, type)

    ///todo: hide the alert not deleted it
    /**
    setTimeout(function(){
        const alert1 = document.getElementById("success-alert")
        alert1.style.opacity = "0%"
        const alert = bootstrap.Alert.getOrCreateInstance('#success-alert')
        //alert.close()
    }, 2000)
    **/   
}

/**
 * Retrieves the current user from localStorage.
 * @returns {Object|null} The user object if found in localStorage, otherwise null.
 */
function getCurrentUser(){
    let user = null
    const storageUser = localStorage.getItem("user")
    if (storageUser) {
        user = JSON.parse(storageUser)
    }
    return user
}

/**
 * Display a loading animation while the request is being processed and has not yet completed
 * @param {boolean} show 
 */
function toggleLoader(show = true) {
    if(show){
        document.getElementById("loader").style.visibility = "visibile"
    }else{
        document.getElementById("loader").style.visibility = "hidden"
    }
}

/**
 * Return a random picture if the input image is null.
 * @param {image} image 
 * @returns {image}
 */
function imageChecked(image) {
    let profile = image;
    if (typeof profile !== "string" || profile === "[object Object]" || profile.trim() === "") {
    return "profile-pics/user-pic.png"; 
    }
    return image
}