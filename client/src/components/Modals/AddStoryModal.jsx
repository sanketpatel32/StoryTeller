import { useState, useContext } from "react";
import styles from "./AddStoryModal.module.css";
import { RiCloseLine } from "react-icons/ri";
import axios from "axios";
import { toast } from 'react-toastify';
import { ModalContext } from "../../context/ModalContext";
import SlideForm from "./AddStoryModalComponents/SlideForm";
import { UserContext } from "../../context/userContext";

const blankSlide = { heading: "", description: "", imageUrl: "", category: "" };

const AddStoryModal = () => {
    const { setIsAddStoryModalOpen } = useContext(ModalContext);
    const { refreshStories } = useContext(UserContext);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [slides, setSlides] = useState([blankSlide, blankSlide, blankSlide]);
    const [currentSlide, setCurrentSlide] = useState(0);

    const handleChange = (event, index) => {
        const { name, value } = event.target;
        setSlides(slides.map((slide, i) => i === index ? { ...slide, [name]: value } : slide));
        setError("");
    };

    const handleAddSlide = () => {
        setSlides([...slides, blankSlide]);
        setCurrentSlide(slides.length);
    };

    const removeSlide = (event, index) => {
        event.stopPropagation();
        setSlides(slides.filter((_, i) => i !== index));
        setCurrentSlide(Math.max(0, currentSlide - Number(index <= currentSlide)));
    };

    const handleSubmit = async () => {
        const missing = slides.findIndex(slide => Object.values(slide).some(value => !value.trim()));
        if (missing >= 0) {
            setCurrentSlide(missing);
            setError(`Complete all fields on slide ${missing + 1}.`);
            return;
        }
        setSaving(true);
        try {
            await axios.post('/api/story/create', { slides });
            refreshStories();
            toast.success("Story created successfully");
            setIsAddStoryModalOpen(false);
        } catch (error) {
            setError(error.response?.data?.error || "Could not post your story. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    return (

        <div className={styles.container}>
            <div className={styles.darkBG} onClick={() => setIsAddStoryModalOpen(false)} />
            <div className={styles.centered}>
                <div className={styles.modal}>
                    <button className={styles.closeBtn} onClick={() => setIsAddStoryModalOpen(false)}>
                        <RiCloseLine style={{ marginBottom: "-3px" }} />
                    </button>


                    <div className={styles.slides}>
                        {slides.map((slide, index) => (
                            <div
                                key={index} className={styles.slide_box}
                                onClick={() => setCurrentSlide(index)}
                                style={{
                                    border: currentSlide === index ? "2px solid #73ABFF" : "none",
                                }}
                            >
                                {slides.length > 3 && <button aria-label={"Remove slide " + (index + 1)} className={styles.close_button} onClick={event => removeSlide(event, index)}>X</button>}
                                slide {index + 1}
                            </div>
                        ))}

                        {slides.length < 6 && <div
                            className={styles.slide_box}
                            onClick={handleAddSlide}
                            style={{ cursor: "pointer" }}
                        >
                            Add +
                        </div>}
                    </div>

                    <SlideForm slide={slides[currentSlide]} slideIndex={currentSlide} handleChange={handleChange} />
                    {error && <p role="alert">{error}</p>}
                    <div className={styles.modalActions}>
                        <div className={styles.actionsContainer}>
                            <div>

                                <button className={`${styles.deleteBtn} ${styles.green}`} disabled={currentSlide === 0} onClick={() => setCurrentSlide(currentSlide - 1)}>Previous</button>
                                <button className={`${styles.deleteBtn} ${styles.blue}`} disabled={currentSlide === slides.length - 1} onClick={() => setCurrentSlide(currentSlide + 1)}>Next</button>
                            </div>
                            <button className={`${styles.deleteBtn} ${styles.pink}`} disabled={saving} onClick={handleSubmit} >Post</button>
                        </div>
                    </div>


                </div>
            </div>
        </div>
    )
};

export default AddStoryModal;
