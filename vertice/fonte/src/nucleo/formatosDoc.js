/* Vértice Docs v0.6.274 — os arquivos que abrem como documento (o que está dentro do arquivo manda, não o nome: documento/docx/outrosDoc.js). Regra pura, sem tela. */
export const ACEITA_DOC = '.docx,.doc,.rtf,.odt,.ott,.fodt,.html,.htm,.mht,.mhtml,.txt,application/msword,application/rtf,text/rtf,application/vnd.oasis.opendocument.text,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
/** o nome sem a extensão, para o documento novo */
export const semExtensaoDoc = (n) => String(n || '').replace(/\.(?:docx?|rtf|odt|ott|fodt|html?|mht(?:ml)?|txt|xml)$/i, '');
/** abre como documento pelo nome (o .docx tem o tipo dele) */
export const ehOutroDoc = (n) => /\.(?:doc|rtf|odt|ott|fodt|html?|mht(?:ml)?|txt|xml)$/i.test(String(n || ''));
