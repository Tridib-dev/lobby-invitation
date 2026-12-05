import React from 'react';
import styled from 'styled-components';
import { X } from 'lucide-react';

type InputBoxProps = {
    value : string;
    onChange : (value : string) => void;
    onFilterClick : () => void;
} 

const Input = ({value , onChange , onFilterClick} : InputBoxProps) => {
  return (
    <StyledWrapper>
      <div className="body">
        <div id="poda">
            <div className="border" />
            <div id="main">
                <div id="search-icon" aria-hidden="true">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={22}
                        height={22}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                    <circle r={8} cy={11} cx={11} />
                    <line y2="16.65" y1={22} x2="16.65" x1={22} />
                    </svg>
                </div>

                <input
                    id="community-search"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder="Search invitations..."
                    type="text"
                    className="input"
                />
                {value && (
                  <button
                    id="clear-search"
                    type="button"
                    aria-label='Clear search'
                    onClick={() => onChange("")}  
                  >
                    <X size={18} />
                  </button>
                )}

                <button
                    id="filter-icon"
                    type="button"
                    aria-label="Open invitation filters"
                    onClick={onFilterClick}
                >
                    <svg
                    aria-hidden="true"
                    viewBox="4.8 4.56 14.832 15.408"
                    width={24}
                    height={24}
                    fill="none"
                    >
                    <path d="M8.16 6.65002H15.83C16.47 6.65002 16.99 7.17002 16.99 7.81002V9.09002C16.99 9.56002 16.7 10.14 16.41 10.43L13.91 12.64C13.56 12.93 13.33 13.51 13.33 13.98V16.48C13.33 16.83 13.1 17.29 12.81 17.47L12 17.98C11.24 18.45 10.2 17.92 10.2 16.99V13.91C10.2 13.5 9.97 12.98 9.73 12.69L7.52 10.36C7.23 10.08 7 9.55002 7 9.20002V7.87002C7 7.17002 7.52 6.65002 8.16 6.65002Z" />
                    </svg>
                </button>
                </div>
        </div>
      </div>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  @keyframes spin-reverse {
    to {
      transform: rotate(-360deg);
    }
  }

  .body {
    display: block;
    width: 100%;
  }

  && {
    width: 75%;
    max-width: 960px;
    min-width: 0;
  }

  @media (max-width: 640px) {
    && {
      width: 100%;
    }
  }

  .grid,
  .white,
  .darkBorderBg,
  .glow,
  #pink-mask,
  #input-mask,
  .filterBorder {
    display: none;
  }

  #poda {
    position: relative;
    width: 100%;
    height: 64px;
    background: linear-gradient(145deg, #a77b5a, #825e41);
    border: 1px solid rgba(245, 223, 187, 0.25);
    border-radius: 4px;
    box-shadow:
      inset 0 0 10px rgba(0, 0, 0, 0.6),
      6px 6px 0px rgba(0, 0, 0, 0.4);
    display: flex;
    align-items: center;
    padding: 4px;
  }

  #main {
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    background: #5b4536;
    border-radius: 8px;
    box-shadow: inset 0 0 8px rgba(0, 0, 0, 0.8);
  }

  .input {
    width: 100%;
    height: 100%;
    padding: 0 85px 0 50px;
    border: none;
    background: transparent;
    font-family: inherit;
    font-size: 18px;
    color: #fff8eb;
    text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
    box-sizing: border-box;
  }

  .input:focus {
    outline: none;
    color: #fff;
  }

  .input::placeholder {
    color: #d9c4ad;
    opacity: 1;
  }

  .border {
    position: absolute;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    pointer-events: none;
  }

  .border::before {
    top: -16px;
    left: -16px;
  }

  .border::after {
    bottom: -16px;
    right: -16px;
  }

  #poda:focus-within > .border::before,
  #poda:focus-within > .border::after {
    color: #d4ac8e;
  }

  #poda:focus-within > .border::before {
    animation: spin 2s linear infinite;
  }

  #poda:focus-within > .border::after {
    animation: spin-reverse 2s linear infinite;
  }

  #search-icon,
  #filter-icon {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 2;
    display: grid;
    place-items: center;
  }

  #search-icon {
    left: 12px;
    pointer-events: none;
  }

  #filter-icon {
    right: 0;
    height: 100%;
    width: 42px;
    background: linear-gradient(145deg, #6c5441, #574334);
    cursor: pointer;
    border-left: 2px solid #2d241d;
  }

  #filter-icon:active {
    background: linear-gradient(145deg, #574334, #6c5441);
  }

  #search-icon svg circle,
  #search-icon svg line {
    stroke: #d4ac8e;
    stroke-width: 2.5;
    filter: drop-shadow(1px 1px 1px rgba(0, 0, 0, 0.7));
  }

  #search-icon svg defs {
    display: none;
  }

  #clear-search {
    position: absolute;
    top: 50%;
    right: 42px;
    z-index: 2;
    display: grid;
    width: 38px;
    height: 100%;
    transform: translateY(-50%);
    place-items: center;
    border: 0;
    background: transparent;
    color: #fff3d6;
    cursor: pointer;
  }

  #clear-search:hover {
      color: #fff;
  }

  #filter-icon svg path {
    stroke: #d4ac8e;
    stroke-width: 1.5;
    filter: drop-shadow(1px 1px 1px rgba(0, 0, 0, 0.7));
  }`;

export default Input;
