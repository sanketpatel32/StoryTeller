import { useState, useContext } from "react";
import styles from "./Modal.module.css";
import { RiCloseLine } from "react-icons/ri";
import axios from "axios";
import { toast } from 'react-toastify';
import { UserContext } from "../../context/userContext";
const RegisterModal = ({ setIsOpen }) => {
    const { setUserDetails } = useContext(UserContext);
    const [warning, setWarning] = useState("");
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const [saving, setSaving] = useState(false);
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { data } = await axios.post('/api/auth/register', formData);
            setUserDetails(data);
            setIsOpen(false);
            toast.success('Signed in');
        } catch (err) {
            setWarning(err.response?.data?.error || 'Could not reach the server. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.darkBG} onClick={() => setIsOpen(false)} />
            <div className={styles.centered}>
                <div className={styles.modal}>
                    <button className={styles.closeBtn} onClick={() => setIsOpen(false)}>
                        <RiCloseLine style={{ marginBottom: "-3px" }} />
                    </button>


                    <div className={styles.modalHeader}>
                        <div className={styles.heading}>Register to SwipTroy</div>
                    </div>


                    <form onSubmit={handleSubmit}>
                        <div className={styles.inputBox}>
                            <span className={styles.label}>Username</span>
                            <input
                                className={styles.input}
                                type="text"
                                id="username"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className={styles.inputBox} >
                            <span className={styles.label}>Password</span>
                            <input className={styles.input}
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className={styles.modalActions}>
                            <div className={styles.actionsContainer}>
                                {warning && <p>{warning}</p>}

                                <button className={styles.deleteBtn} disabled={saving} type="submit">Register</button>
                            </div>
                        </div>
                    </form>


                </div>
            </div>
        </div>
    )
};

export default RegisterModal;
