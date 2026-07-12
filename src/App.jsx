import React, { useState, useEffect, useRef } from 'react';
import { FOLDERS, INITIAL_CHATS } from './retroBureaucraticMockData';
import { playTypewriterSound, playStampSlamSound } from './soundSynth';
import TypewriterText from './TypewriterText';
import { Files, User, Scale, FileText, FolderLock, Send, Archive, ShieldCheck, Search, AlertCircle } from 'lucide-react';

export default function App() {
  const [folders, setFolders] = useState(FOLDERS);
  const [chats, setChats] = useState(INITIAL_CHATS);
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [selectedChatId, setSelectedChatId] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [inputText, setInputText] = useState('');
  const [animatingMessageIds, setAnimatingMessageIds] = useState(new Set());
  const messagesEndRef = useRef(null);

  const activeChat = chats.find(c => c.id === selectedChatId) || chats[0];

  useEffect(() => {
    const updatedFolders = folders.map(folder => {
      const count = folder.id === 'all' ? chats.length : chats.filter(chat => chat.type === folder.id).length;
      return { ...folder, count };
    });
    setFolders(updatedFolders);
  }, [chats]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.history, animatingMessageIds]);

  const filteredChats = chats.filter(chat => {
    const folderMatch = selectedFolder === 'all' || chat.type === selectedFolder;
    const searchMatch = chat.name.toLowerCase().includes(searchQuery.toLowerCase());
    return folderMatch && searchMatch;
  });

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const messageText = inputText.trim();
    setInputText('');
    const timestamp = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const userMsgId = `me-${Date.now()}`;

    const newUserMsg = {
      id: userMsgId,
      sender: 'me',
      senderName: 'Старший Архивариус',
      text: messageText,
      timestamp,
      status: 'sent',
      type: 'outgoing'
    };

    setAnimatingMessageIds(prev => new Set(prev).add(userMsgId));
    setChats(prev => prev.map(c => c.id === activeChat.id ? { ...c, history: [...c.history, newUserMsg] } : c));

    // Удар штампа через 2.2 сек
    setTimeout(() => {
      playStampSlamSound();
      setChats(prev => prev.map(c => c.id === activeChat.id ? {
        ...c,
        history: c.history.map(m => m.id === userMsgId ? { ...m, status: 'read' } : m)
      } : c));
    }, 2200);

    // Ответ через 3.8 сек
    setTimeout(() => {
      const botResponses = activeChat.autoReplies || ["Рапорт получен."];
      const botText = botResponses[Math.floor(Math.random() * botResponses.length)];
      const botMsgId = `bot-${Date.now()}`;
      const botMsg = {
        id: botMsgId,
        sender: 'them',
        senderName: activeChat.name,
        text: botText,
        timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        status: 'read',
        type: 'incoming'
      };

      setAnimatingMessageIds(prev => new Set(prev).add(botMsgId));
      setChats(prev => prev.map(c => c.id === activeChat.id ? { ...c, history: [...c.history, botMsg] } : c));
    }, 3800);
  };

  return (
    <div className="w-screen h-screen bg-desk-texture bg-cover bg-center flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-black/30 pointer-events-none" />
      <div className="w-full max-w-6xl h-[90vh] grid grid-cols-12 rounded shadow-2xl border border-stone-800 bg-[#fbf4e2]/95 relative overflow-hidden aged-paper">

        {/* Шапка ведомства */}
        <div className="col-span-12 h-8 bg-amber-950 text-amber-100 flex items-center justify-between px-4 text-xs font-mono border-b border-amber-900">
          <div className="flex items-center gap-2">
            <Archive className="w-4 h-4 text-amber-400" />
            <span>ИРНОВИЯ • КОМИТЕТ СВЯЗИ • АРХИВ ДЕЛ</span>
          </div>
          <span>ДЕЖУРНЫЙ: СТ. АРХИВАРИУС</span>
        </div>

        {/* Левая панель - Архив */}
        <div className="col-span-4 border-r border-amber-900/30 flex flex-col h-[calc(90vh-32px)] bg-[#fbf4e2] ledger-margin-left">
          <div className="p-4 border-b border-amber-900/20 bg-amber-100/40">
            <h2 className="font-handwritten text-3xl font-bold ink-text-blue text-center mb-2">Архив Канцелярии</h2>
            <div className="flex flex-wrap gap-1 justify-center">
              {folders.map(folder => (
                <button
                  key={folder.id}
                  onClick={() => setSelectedFolder(folder.id)}
                  className={`px-2 py-1 text-xs rounded border ${selectedFolder === folder.id ? 'bg-amber-900 text-[#fbf4e2]' : 'bg-amber-100/50'}`}
                >
                  {folder.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {filteredChats.map(chat => (
              <div
                key={chat.id}
                onClick={() => setSelectedChatId(chat.id)}
                className={`p-3 rounded border cursor-pointer ${chat.id === activeChat.id ? 'bg-[#e9dec2]' : 'bg-amber-100/10'}`}
              >
                <span className="font-handwritten text-2xl font-bold ink-text-blue block">{chat.signature}</span>
                <span className="text-[10px] text-stone-500 uppercase">{chat.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Правая панель - Чат */}
        <div className="col-span-8 flex flex-col h-[calc(90vh-32px)] bg-[#fdfaf2] ledger-margin-left">
          <div className="p-4 border-b border-amber-900/20 bg-[#e9dec2]/40 flex justify-between items-center">
            <span className="font-handwritten text-3xl font-extrabold ink-text-blue">{activeChat.signature}</span>
            <span className="text-xs text-amber-950 font-bold uppercase">{activeChat.type}</span>
          </div>

          {/* Лента сообщений */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 ledger-lines">
            {activeChat.history.map((msg, index) => {
              const isMe = msg.sender === 'me';
              const isAnimating = animatingMessageIds.has(msg.id);
              return (
                <div key={msg.id || index} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-paper-slide`}>
                  <div className="w-full max-w-[80%] aged-paper p-4 bg-[#faf2db]">
                    <div className="flex justify-between border-b pb-1 mb-2">
                      <span className="text-[9px] uppercase font-bold font-mono text-stone-500">{isMe ? 'Исходящее донесение' : 'Входящий рапорт'}</span>
                      <span className="text-[9px] font-mono">ЛИСТ № {index + 1}</span>
                    </div>
                    <span className="font-handwritten text-xl font-bold ink-text-blue block mb-2">{isMe ? 'Старший Архивариус' : msg.senderName}</span>
                    <div className="text-sm font-typewriter">
                      {isAnimating ? <TypewriterText text={msg.text} onComplete={() => setAnimatingMessageIds(prev => {
                        const copy = new Set(prev);
                        copy.delete(msg.id);
                        return copy;
                      })} /> : msg.text}
                    </div>
                    <div className="mt-3 flex justify-between items-end border-t pt-2 text-[9px] font-mono">
                      <span>ВРЕМЯ: {msg.timestamp}</span>
                      <div className="border border-red-600 text-red-600 px-2 py-0.5 rounded font-bold uppercase transform rotate-[-6deg] animate-stamp-slam">
                        {isMe ? (msg.status === 'sent' ? 'ОТПРАВЛЕНО' : 'ПРИНЯТО К СВЕДЕНИЮ') : 'ПРИБЫЛО'}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Форма отправки */}
          <form onSubmit={handleSendMessage} className="p-4 bg-[#f4ebd0] flex gap-3">
            <textarea
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Запишите рапорт..."
              className="flex-1 bg-[#fbf4e2] rounded border p-2 text-sm font-typewriter h-12"
            />
            <button type="submit" className="bg-amber-900 text-[#fbf4e2] px-6 rounded font-bold uppercase text-xs">ОТПРАВИТЬ</button>
          </form>
        </div>

      </div>
    </div>
  );
}