using Microsoft.AspNetCore.SignalR;

namespace Pantera.Api.Hubs;

public sealed class NotificationHub : Hub
{
    public override Task OnConnectedAsync()
    {
        return base.OnConnectedAsync();
    }
}
