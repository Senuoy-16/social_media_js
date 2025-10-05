
setupUI()
getUser()
getPosts()

/**
 * Retrieves the user ID from the URL query parameters.
 * @returns {string|null} The user ID if available, otherwise null.
 */
function getCurrentUserId() {
    const urlParams = new URLSearchParams(window.location.search)
    const id = urlParams.get("userid")
    return id
}

/**
 * Retrieves and displays the user information based on the user ID from the URL.
 */
function getUser() 
{   
    const id = getCurrentUserId()
    axios.get(`${baseUrl}/users/${id}`)
    .then(response => {
        const user = response.data.data

        document.getElementById("main-info-email").innerHTML = user.email
        document.getElementById("main-info-name").innerHTML = user.name
        document.getElementById("main-info-username").innerHTML = user.username 
        document.getElementById("main-info-image").src = imageChecked(user.profile_image)

        document.getElementById("posts-count").innerHTML =   user.posts_count
        document.getElementById("comments-count").innerHTML = user.comments_count

        document.getElementById("profile-title-posts").innerHTML = user.username
    })
}

/**
 * Retrieves and displays the posts from the Api
 */
function getPosts(){
    const id = getCurrentUserId()
    axios.get(`${baseUrl}/users/${id}/posts`)
    .then(response => {
        const posts = response.data.data
        document.getElementById("posts-user").innerHTML = ""
        for (const post of posts) {
            const author = post.author
            let postTtile = "" 

            if (post.title != null){
                postTtile = post.title
            }

            
            let user = getCurrentUser()
            let isMyPost = user != null && author.id == user.id
            let editBtnContent = ``

            if(isMyPost){
                editBtnContent =
                `
                <button class="btn btn-danger mx-2" style="float: right;" onclick="deletePostsBtnClicked('${encodeURIComponent(JSON.stringify(post))}')" >delete</button>
                <button class="btn btn-secondary" style="float: right;" onclick="editPostsBtnClicked('${encodeURIComponent(JSON.stringify(post))}')" >edit</button>
               
                `
                
            }

            let content = 
            `
                <div class="card shadow mb-3" >
                    <div class="card-header">
                        <img class="rounded-circle border border-2" src="${imageChecked(author.profile_image)}" alt="" style="height: 40px; width: 40px;">
                        <b>${author.username}</b>
                        ${editBtnContent}
                    </div>
                    <div class="card-body" onclick="postClicked(${post.id})" style="cursor:pointer;">
                        <img class="w-100 " src="${post.image}" alt="">
                        
                        <h6 style="color: rgb(193, 193, 193);" class="mt-1">
                            ${post.created_at}
                        </h6>
                        
                        <h5>
                           ${postTtile}
                        </h5>

                        <p>
                            ${post.body}
                        </p>

                        <hr>

                        <div>
                            <i class="fa-solid fa-pen"></i>
                            <span>
                                (${post.comments_count}) Comments
                            </span>
                        </div>
                    </div>
                </div>
            `;
            document.getElementById("posts-user").innerHTML += content;
        }
    })
}
