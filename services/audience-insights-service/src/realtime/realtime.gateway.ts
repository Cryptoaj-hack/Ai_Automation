import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class RealtimeGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private connectedClients: Map<string, Socket> = new Map();

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
    this.connectedClients.set(client.id, client);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    this.connectedClients.delete(client.id);
  }

  @SubscribeMessage('subscribe:audience')
  handleSubscribeAudience(client: Socket, payload: any) {
    const { workspaceId, segmentId } = payload;
    const room = `audience:${workspaceId}:${segmentId}`;
    client.join(room);
    console.log(`Client ${client.id} joined room ${room}`);
  }

  @SubscribeMessage('unsubscribe:audience')
  handleUnsubscribeAudience(client: Socket, payload: any) {
    const { workspaceId, segmentId } = payload;
    const room = `audience:${workspaceId}:${segmentId}`;
    client.leave(room);
    console.log(`Client ${client.id} left room ${room}`);
  }

  broadcastAudienceUpdate(workspaceId: string, segmentId: string, data: any) {
    const room = `audience:${workspaceId}:${segmentId}`;
    this.server.to(room).emit('audience:update', data);
  }

  broadcastRecommendation(workspaceId: string, recommendation: any) {
    const room = `workspace:${workspaceId}`;
    this.server.to(room).emit('audience:recommendation', recommendation);
  }

  broadcastTrendUpdate(workspaceId: string, trend: any) {
    const room = `workspace:${workspaceId}`;
    this.server.to(room).emit('audience:trend', trend);
  }

  broadcastOpportunityUpdate(workspaceId: string, opportunity: any) {
    const room = `workspace:${workspaceId}`;
    this.server.to(room).emit('audience:opportunity', opportunity);
  }
}
