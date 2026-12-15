import React, {useState} from 'react';
import '../../App.css';
import ReactModal from 'react-modal';
import { pass } from 'three/tsl';
import { validateString } from '../../helpers';
import { register } from '../../auth';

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


export type SignupUser = {
  "firstName": string, 
  "lastName": string,
  "username": string,
  "email": string,
  "password": string
}

interface SignUpModalProps {
  isOpen : boolean;
  handleClose : () => void;
}

function SignUpModal({isOpen, handleClose} : SignUpModalProps) {
  const [showSignUpModal, setShowSignUpModal] = useState(isOpen);
  const [message, setMessage] = useState("");
  
  const handleCloseSignUpModal = () => {
    setShowSignUpModal(false);

    handleClose();
  };
  

  let firstName : HTMLInputElement | null;
  let lastName : HTMLInputElement | null;
  let username : HTMLInputElement | null;
  let email : HTMLInputElement | null;
  let password : HTMLInputElement | null;
  let repeatPassword : HTMLInputElement | null;
  // if (loading) {
  //   return <LoadingPage />;
  // }
  // if (error) {
  //   return <ErrorPage message={error.message}/>;
  // }

  
  return (
    <div>
      <ReactModal
        // name='SignUpModal'
        isOpen={showSignUpModal}
        contentLabel='Sign Up User'
        style={customStyles}
      >
        <form
          className='form'
          id='add-instructor'
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              if (validateString(password?.value, "password") != validateString(repeatPassword?.value, "repeatPassword")) {
                throw Error("password does not match repeat password!");
              }

              const tempUser : SignupUser = {
                "firstName": validateString(firstName?.value, "firstName"), 
                "lastName": validateString(lastName?.value, "lastName"),
                "username": validateString(username?.value, "username"),
                "email": validateString(email?.value, "email"),
                "password": validateString(password?.value, "password")
              };

              const response = await register(tempUser);

              setShowSignUpModal(false);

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
            First Name:
            <br />
            <input
                ref={(node) => {
                firstName = node;
                }}
                autoFocus={true}
            />
            </label>
        </div>
        <div className='form-group'>
            <label>
            Last Name:
            <br />
            <input
                ref={(node) => {
                lastName = node;
                }}
            />
            </label>
        </div>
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
            Email:
            <br />
            <input
                ref={(node) => {
                email = node;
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
        <div className='form-group'>
            <label>
            Repeat Password:
            <br />
            <input
                type='password'
                ref={(node) => {
                repeatPassword = node;
                }}
            />
            </label>
        </div>
          <br />
          <p>{message}</p>
          <br />
          <button className='button add-button' type='submit'>
            Sign Up
          </button>
        </form>

        <button className='button cancel-button' onClick={handleCloseSignUpModal}>
          Exit
        </button>
      </ReactModal>
    </div>
  );
}

export default SignUpModal;
