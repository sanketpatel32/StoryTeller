import { useState, useEffect, useContext } from 'react';
import styles from "./StoryModal.module.css";
import { toast } from "react-toastify";
import { RiCloseLine, RiSendPlaneLine, RiArrowLeftSLine, RiArrowRightSLine, RiBookmarkFill } from 'react-icons/ri';
import { UserContext } from '../../context/userContext';
import { ModalContext } from '../../context/ModalContext';
import axios from 'axios';

const StoryModal = ({ closeModal, story }) => {
    const { userDetails, setUserDetails, refreshStories } = useContext(UserContext);
    const { setIsLoginModalOpen } = useContext(ModalContext);
    const [currentslide, setCurrentSlide] = useState(0);
    const storyLiked = userDetails?.likes.includes(story._id);
    const storyBookmarked = userDetails?.bookmarks.includes(story._id);
    const [count, setCount] = useState(story.totalLikes);

    const reactToStory = async (action, field) => {
        if (!userDetails) {
            closeModal();
            setIsLoginModalOpen(true);
            return;
        }
        if (userDetails[field].includes(story._id)) return;
        try {
            const { data } = await axios.put('/api/story/' + action + '/' + story._id);
            setCount(data.story.totalLikes);
            setUserDetails(current => {
                if (current?._id !== userDetails._id || current[field].includes(story._id)) return current;
                return { ...current, [field]: [...current[field], story._id] };
            });
        } catch {
            toast.error('Could not save your ' + action + '. Please try again.');
        }
    };

    const finish = () => {
        if (count !== story.totalLikes) refreshStories();
        closeModal();
    };

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.origin + '/story/' + story._id);
            toast.success('Link copied');
        } catch {
            toast.error('Could not copy the story link.');
        }
    };

    const previousSlide = () => setCurrentSlide(index => Math.max(0, index - 1));
    const nextSlide = () => setCurrentSlide(index => Math.min(index + 1, story.slides.length - 1));

    useEffect(() => {
        if (currentslide >= story.slides.length - 1) return;
        const timer = setTimeout(() => setCurrentSlide(index => index + 1), 10000);
        return () => clearTimeout(timer);
    }, [story, currentslide]);

    return (
        <div className={styles.background}>
            {story && story.slides && story.slides[currentslide] && (
                <div
                    className={`${styles.container} ${styles.backgroundImage}`}
                    style={{
                        backgroundImage: `url(${story.slides[currentslide].imageUrl})`,
                    }}
                >

                    <div className={styles.slideContainer}>
                        {story.slides.map((slide, index) =>
                            index < currentslide ? (
                                <span
                                    key={index}
                                    className={`${styles.slide} ${styles.dark}`}
                                ></span>
                            ) : index === currentslide ? (
                                <span
                                    key={index}
                                    className={`${styles.slide} ${styles.dark} ${styles.animated}`}
                                ></span>
                            ) : (
                                <span key={index} className={styles.slide}></span>
                            )
                        )}
                    </div>


                    <div className={styles.ButtonContainer}>
                        <button className={styles.slideCloseBtn} aria-label="Close story" onClick={finish}><RiCloseLine /></button>
                        <button className={styles.slideCloseBtn} aria-label="Copy link" onClick={copyLink}><RiSendPlaneLine /></button>
                    </div>


                    <div>
                        <button className={styles.leftSlide} aria-label="Previous slide" onClick={previousSlide}><RiArrowLeftSLine /></button>
                        <button className={styles.rightSlide} aria-label="Next slide" onClick={nextSlide}><RiArrowRightSLine /></button>
                    </div>


                    <div className={styles.detailsContainer}>
                        <h1 className={styles.align}>
                            {story.slides[currentslide].heading}
                        </h1>
                        <p className={styles.descriptionAlign}>
                            {story.slides[currentslide].description}
                        </p>


                        <div className={styles.ButtonContainerBookmark}>

                            <button aria-label="Bookmark" aria-pressed={!!storyBookmarked} className={[styles.slideBookmarkBtn, storyBookmarked && styles.bookmarkedBtn].filter(Boolean).join(" ")} onClick={() => reactToStory("bookmark", "bookmarks")}><RiBookmarkFill /></button>
                            <button aria-label="Like" aria-pressed={!!storyLiked} className={styles.slideBookmarkBtn} onClick={() => reactToStory("like", "likes")}>
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill={storyLiked ? 'red' : 'white'} // Fill color based on isLiked state
                                    width="24"
                                    height="24"
                                >
                                    <path
                                        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                                    />

                                </svg>

                                <span className={styles.likeNumber}>{count}</span>
                            </button>

                        </div>
                    </div>
                </div>
            )}


        </div>
    );

};

export default StoryModal;
