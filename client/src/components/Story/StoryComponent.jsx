import React, { useState } from 'react';
import style from './StoryComponent.module.css';
import StoryModal from '../Modals/StoryModal';

const StoryComponent = ({ story }) => {
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
  return (
    <div>
      <div
        className={style.container}
        style={{ backgroundImage: 'url(' + story.slides[0].imageUrl + ')' }}
        role="button"
        tabIndex={0}
        onClick={() => setIsStoryModalOpen(true)}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setIsStoryModalOpen(true);
          }
        }}
      >
        <div className={style.content}>
          <div className={style.heading}>
            {story.slides[0].heading}
          </div>
          <div className={style.description}>
            {story.slides[0].description}
          </div>
        </div>
      </div>
      <div className={style.modal}>
        {isStoryModalOpen && <StoryModal closeModal={() => setIsStoryModalOpen(false)} story={story} />}
      </ div>
    </div>
  );
};

export default StoryComponent;
