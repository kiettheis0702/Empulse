export const normalize = (text: string) => text.toLocaleLowerCase('vi').replace(/[^\p{L}\p{N}]/gu, '');
