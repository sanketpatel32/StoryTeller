import React from 'react'
import StoryFeed from '../../components/Story/StoryFeed'
import styles from './BookMark.module.css'
const BookMark = () => {
  return (
    <div className={styles.container}><StoryFeed bookmarks />

    </div>
  )
}

export default BookMark