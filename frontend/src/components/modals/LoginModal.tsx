import React, {useState} from 'react';
import '../../App.css';
import ReactModal from 'react-modal';
import { pass } from 'three/tsl';
import { validateString } from '../../helpers';
import { login, register } from '../../auth';

//For react-modal
ReactModal.setAppElement('#root');
const customStyles = {
  overlay: {
    zIndex: 1000,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    pointerEvents: 'auto' as const
  },
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    marginRight: '-50%',
    transform: 'translate(-50%, -50%)',
    width: '50%',
    border: '1px solid #28547a',
    borderRadius: '4px',
    backgroundColor: '#16171d',
    pointerEvents: 'auto' as const
  }
};


export type LoginUser = {
  "username": string,
  "password": string
}


interface LoginModalProps {
  isOpen : boolean;
  handleClose : () => void;
}

function LoginModal({isOpen, handleClose} : LoginModalProps) {
  const [showLoginModal, setShowLoginModal] = useState(isOpen);
  const [message, setMessage] = useState("");
  
  const handleCloseLoginModal = () => {
    setShowLoginModal(false);

    handleClose();
  };
  
  let username : HTMLInputElement | null;
  let password : HTMLInputElement | null;
  // if (loading) {
  //   return <LoadingPage />;
  // }
  // if (error) {
  //   return <ErrorPage message={error.message}/>;
  // }

  
  return (
    <div>
      <ReactModal
        // name='LoginModal'
        isOpen={showLoginModal}
        contentLabel='Sign Up User'
        style={customStyles}
      >
        <form
          className='form'
          id='add-instructor'
          onSubmit={async (e) => {
            e.preventDefault();
            try {

              const tempLoginUser : LoginUser = {
                "username": validateString(username?.value, "username"),
                "password": validateString(password?.value, "password")
              };

              const response = await login(tempLoginUser);

              setShowLoginModal(false);

              handleClose();
            } catch (err) {
              if (err instanceof Error) {
                setMessage(err.message);
              }
            }
            
            
          }}
        >
        <div className='form-group'>
            <label>
            Username:
            <br />
            <input
                ref={(node) => {
                username = node;
                }}
            />
            </label>
        </div>
        <div className='form-group'>
            <label>
            Password:
            <br />
            <input
                type='password'
                ref={(node) => {
                password = node;
                }}
            />
            </label>
        </div>
          <br />
          <p>{message}</p>
          <br />
          <button className='button add-button' type='submit'>
            Login
          </button>
        </form>

        <button className='button cancel-button' onClick={handleCloseLoginModal}>
          Exit
        </button>
      </ReactModal>
    </div>
  );
}

export default LoginModal;
