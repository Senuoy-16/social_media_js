
let currentPage = 1
let lastPage = 1
/**-----------INFINITE SCROLL-------------**/
window.addEventListener("scroll", function () {
    const endOfPage = window.innerHeight + window.scrollY >= document.body.scrollHeight
    console.log(window.innerHeight , window.scrollY , document.body.scrollHeight)
    if (endOfPage && currentPage <= lastPage) {
        currentPage = currentPage + 1
        getPosts(false, currentPage)
    }
})
/**-----------INFINITE SCROLL-------------**/

setupUI()
getPosts()


/**
 * Fetches posts from the server and displays them on the page.
 * @param {boolean} reload - A flag to indicate whether to reload the posts list. If set to true, the existing posts will be cleared before loading new posts. Default is true.
 * @param {number} page - The page number to fetch. It defaults to 1 if not provided. Used for paginated requests to load specific pages of posts.
 */
function getPosts(reload = true, page = 1){
    toggleLoader(true)
    axios.get(`${baseUrl}/posts?limit=50&page=${page}`)
    .then(response => {
        toggleLoader(false)
        const posts = response.data.data;
        lastPage = response.data.meta.last_page
        // Correct ID
        if(reload) {
            document.getElementById("posts").innerHTML = "";
        }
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
                <div class="card shadow mb-3">
                    <div class="card-header">
                        <span onclick="userClicked(${author.id})" style="cursor:pointer;">
                            <img class="rounded-circle border border-2" src="${imageChecked(author.profile_image)}" alt="" style="height: 40px; width: 40px;">
                            <b>${author.username}</b>
                        </span>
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
            document.getElementById("posts").innerHTML += content;
        }
    })
}




