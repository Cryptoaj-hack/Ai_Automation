import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, X, CheckCircle, Clock } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

interface Plan {
  plan: Array<{
    tool: string;
    args: any;
    approval_required: boolean;
    explain: string;
  }>;
  summary: string;
  estimated_time_seconds: number;
}

export default function ChatOpsWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [pendingApproval, setPendingApproval] = useState<{ plan: Plan; commandId: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chatops/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          agency_id: 'current-agency-id',
          user_id: 'current-user-id'
        })
      });

      const data = await response.json();

      const assistantMessage: Message = {
        id: data.message_id,
        role: 'assistant',
        content: data.response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (data.type === 'approval_required' && data.plan) {
        setPendingApproval({ plan: data.plan, commandId: data.command_id });
      }
    } catch (error) {
      console.error('ChatOps error:', error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'system',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproval = async (approved: boolean) => {
    if (!pendingApproval) return;

    setIsLoading(true);

    try {
      const response = await fetch('/api/chatops/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          command_id: pendingApproval.commandId,
          approved,
          user_id: 'current-user-id'
        })
      });

      const data = await response.json();

      const resultMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: approved ? data.message : 'Command cancelled',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, resultMessage]);
      setPendingApproval(null);
    } catch (error) {
      console.error('Approval error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-all z-50"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-lg shadow-2xl flex flex-col z-50">
          <div className="bg-blue-600 text-white p-4 rounded-t-lg flex justify-between items-center">
            <div>
              <h3 className="font-semibold">ChatOps Assistant</h3>
              <p className="text-xs opacity-90">AI-powered operations</p>
            </div>
            <button onClick={() => setIsOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-lg ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : msg.role === 'system'
                      ? 'bg-gray-200 text-gray-700'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {pendingApproval && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-900 mb-2">
                  Approval Required
                </h4>
                <p className="text-sm text-yellow-800 mb-3">
                  {pendingApproval.plan.summary}
                </p>
                <div className="space-y-2 mb-4">
                  {pendingApproval.plan.plan.map((step, i) => (
                    <div key={i} className="flex items-start space-x-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-yellow-600 mt-0.5" />
                      <span className="text-yellow-900">{step.explain}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center space-x-2 text-xs text-yellow-700 mb-3">
                  <Clock className="w-4 h-4" />
                  <span>Estimated time: {pendingApproval.plan.estimated_time_seconds}s</span>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleApproval(true)}
                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleApproval(false)}
                    className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 p-3 rounded-lg">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t">
            <div className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !isLoading && sendMessage()}
                placeholder="Ask ChatOps..."
                disabled={isLoading || !!pendingApproval}
                className="flex-1 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50"
              />
              <button
                onClick={sendMessage}
                disabled={isLoading || !!pendingApproval}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Powered by Local LLM
            </p>
          </div>
        </div>
      )}
    </>
  );
}
