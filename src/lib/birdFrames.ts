export const FLAP_CYCLE = [7, 8, 9, 4, 3, 2, 1, 12, 11, 10, 6, 5];


export const APEX_INDEX = 6;
export const DOWN_FRAME = 7;

export const frameSrc = (n: number) => n === 7
  ? "/art/birds/bird-left-starting-and-7.png"
  : `/art/birds/bird-left-${n}.png`;


export const PERCHED_SRC =  "/art/birds/bird-perching.webp";
export const PERCH_ID = "mailbox-perch";
