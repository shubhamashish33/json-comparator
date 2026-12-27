/* global globalThis */
import { processTask } from "./engine/processing.js";

globalThis.onmessage = ({data:{id,task,payload}}) => {
  const send = message => globalThis.postMessage({id,task,...message});
  try {
    const result = processTask(task,payload,(label,progress) => send({type:"progress",label,progress}));
    send({type:"result",result});
  } catch (error) {
    send({type:"error",error:{message:error.message || "Document processing failed"}});
  }
};
