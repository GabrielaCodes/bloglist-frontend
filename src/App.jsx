
import { useState, useEffect } from 'react'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])

  const [user, setUser] = useState(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    return loggedUserJSON ? JSON.parse(loggedUserJSON) : null
  })

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [notification, setNotification] = useState(null)
  const [showBlogForm, setShowBlogForm] = useState(false)

  const setNotificationMessage = (message) => {
    setNotification(message)

    setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  useEffect(() => {
    if (user) {
      const fetchBlogs = async () => {
        try {
          const blogs = await blogService.getAll()
          setBlogs(blogs)
        } catch (_error) {
          setNotificationMessage('Failed to fetch blogs')
        }
      }

      fetchBlogs()
    }
  }, [user])

  const handleLogin = async (event) => {
    event.preventDefault()

    try {
      const credentials = {
        username,
        password
      }

      const loggedInUser = await loginService.login(credentials)

      window.localStorage.setItem(
        'loggedBlogappUser',
        JSON.stringify(loggedInUser)
      )

      setUser(loggedInUser)
      setUsername('')
      setPassword('')

      setNotificationMessage(`Welcome ${loggedInUser.name}!`)
    } catch (error) {
      setNotificationMessage(
        error.response?.data?.error || 'Login failed'
      )
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    setUser(null)
    setBlogs([])
    setShowBlogForm(false)

    setNotificationMessage('Logged out successfully')
  }

  const createBlog = async (blogObject) => {
    try {
      await blogService.create(blogObject, user.token)

      const updatedBlogs = await blogService.getAll()
      setBlogs(updatedBlogs)

      setShowBlogForm(false)

      setNotificationMessage(
        `a new blog ${blogObject.title} by ${blogObject.author} added`
      )

      return true
    } catch (error) {
      setNotificationMessage(
        error.response?.data?.error || 'Failed to create blog'
      )

      return false
    }
  }

  const likeBlog = async (blog) => {
    try {
      const updatedBlog = {
        title: blog.title,
        author: blog.author,
        url: blog.url,
        likes: blog.likes + 1,
        user: blog.user?.id || blog.user?._id || blog.user
      }

      const returnedBlog = await blogService.update(
        blog.id,
        updatedBlog
      )

      setBlogs(blogs.map(b =>
        b.id === returnedBlog.id ? returnedBlog : b
      ))
    } catch (_error) {
      setNotificationMessage('Failed to like blog')
    }
  }

  const deleteBlog = async (blog) => {
    const confirmDelete = window.confirm(
      `Remove blog ${blog.title} by ${blog.author}?`
    )

    if (!confirmDelete) {
      return
    }

    try {
      await blogService.remove(blog.id, user.token)

      setBlogs(blogs.filter(b => b.id !== blog.id))

      setNotificationMessage(
        `Blog "${blog.title}" removed successfully`
      )
    } catch (error) {
      setNotificationMessage(
        error.response?.data?.error || 'Failed to delete blog'
      )
    }
  }

  if (user === null) {
    return (
      <div>
        <Notification message={notification} />

        <h2>Log in to application</h2>

        <form onSubmit={handleLogin}>
          <div>
            username
            <input
              value={username}
              onChange={({ target }) => setUsername(target.value)}
            />
          </div>

          <div>
            password
            <input
              type="password"
              value={password}
              onChange={({ target }) => setPassword(target.value)}
            />
          </div>

          <button type="submit">login</button>
        </form>
      </div>
    )
  }

  const sortedBlogs = [...blogs].sort(
    (a, b) => b.likes - a.likes
  )

  return (
    <div>
      <Notification message={notification} />

      <h2>blogs</h2>

      <p>
        {user.name} logged in
        <button onClick={handleLogout}>logout</button>
      </p>

      {showBlogForm ? (
        <BlogForm
          createBlog={createBlog}
          cancel={() => setShowBlogForm(false)}
        />
      ) : (
        <button onClick={() => setShowBlogForm(true)}>
          create new blog
        </button>
      )}

      <h3>Blog list</h3>

      {sortedBlogs.map(blog =>
        <Blog
          key={blog.id}
          blog={blog}
          likeBlog={likeBlog}
          deleteBlog={deleteBlog}
          canDelete={blog.user?.username === user.username}
        />
      )}
    </div>
  )
}

export default App
