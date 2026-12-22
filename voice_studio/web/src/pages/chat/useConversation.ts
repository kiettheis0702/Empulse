import { useEffect, useState } from 'react'
import {
  openStream,
  reply,
  sendMessage,
  stopChat,
  type Message,
  type Respond,
  type VideoContext,
} from '../../api/chat'
import { initialChat, reduceChat, type ChatEvent } from './events'

export function useConversation(id: string) {
  const [snapshot, setSnapshot] = useState({ id, ...initialChat, offline: false })
  useEffect(() => {
    let state = initialChat
    let stream: EventSource
    let timer: number
    let paint = 0
    // Reopening a long conversation replays thousands of rows. Draw them together.
    function show(offline: boolean) {
      clearTimeout(paint)
      paint = 0
      setSnapshot({ id, ...state, offline })
    }
    function connect() {
      stream = openStream(id, state.cursor)
      stream.onopen = () => show(false)
      stream.onmessage = (event) => {
        const row: ChatEvent = JSON.parse(event.data)
        state = reduceChat(state, row)
        paint ||= window.setTimeout(show, 30, false)
      }
      stream.onerror = () => {
        stream.close()
        show(true)
        timer = window.setTimeout(connect, 2000)
      }
    }
    if (id) connect()
    return () => {
      stream?.close()
      clearTimeout(timer)
      clearTimeout(paint)
    }
  }, [id])
  const answer: Respond = (rid, body) => reply(id, rid, body)
  return {
    ...(snapshot.id === id ? snapshot : { id, ...initialChat, offline: false }),
    send: (message: Message) => sendMessage(id, message),
    stop: () => stopChat(id),
    answer,
  }
}
export type Chat = ReturnType<typeof useConversation>

export function attachContext(context: VideoContext) {
  window.dispatchEvent(new CustomEvent('studio:attach', { detail: context }))
}
