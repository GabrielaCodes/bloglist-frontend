
// @vitest-environment jsdom

import { describe, test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

describe('BlogForm component', () => {
  test('calls createBlog with the correct details when a new blog is created', async () => {
    const user = userEvent.setup()
    const createBlog = vi.fn().mockResolvedValue(true)
    const cancel = vi.fn()

    render(
      <BlogForm createBlog={createBlog} cancel={cancel} />
    )

    await user.type(
      screen.getByLabelText('title'),
      'Testing React components'
    )

    await user.type(
      screen.getByLabelText('author'),
      'Gabby'
    )

    await user.type(
      screen.getByLabelText('url'),
      'https://example.com'
    )

    await user.click(screen.getByText('create'))

    expect(createBlog).toHaveBeenCalledTimes(1)

    expect(createBlog).toHaveBeenCalledWith({
      title: 'Testing React components',
      author: 'Gabby',
      url: 'https://example.com'
    })
  })
})
