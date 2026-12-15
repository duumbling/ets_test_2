#include <windows.h>
#include <cstdio>
#include <cassert>
#include "../sdk/scssdk_telemetry.h"
static scs_telemetry_event_callback_t events[5];
static scs_telemetry_channel_callback_t receive;
static void *head,*lights;
static scs_result_t reg(scs_event_t id,scs_telemetry_event_callback_t cb,void*){
 events[id]=cb;return 0;
}
static scs_result_t channel(scs_string_t name,scs_u32_t,scs_value_type_t,scs_u32_t,scs_telemetry_channel_callback_t cb,void *ctx){
 receive=cb;
 if(!strcmp(name,"truck.head.offset"))head=ctx;
 if(!strcmp(name,"truck.light.parking"))lights=ctx;
 return 0;
}
int main(){
 HMODULE lib=LoadLibraryA(".\\CabFocus.dll");assert(lib);
 auto init=(decltype(&scs_telemetry_init))GetProcAddress(lib,"scs_telemetry_init");
 auto close=(decltype(&scs_telemetry_shutdown))GetProcAddress(lib,"scs_telemetry_shutdown");
 assert(init&&close);
 scs_telemetry_init_params_v100_t p={};
 p.register_for_event=reg;p.register_for_channel=channel;
 p.common.log=[](scs_log_type_t,const char *s){puts(s);};
 assert(init(1,&p)==SCS_RESULT_unsupported);
 assert(init(SCS_TELEMETRY_VERSION_1_01,&p)==0);
 HWND w=CreateWindowA("STATIC","SDK test",WS_VISIBLE|WS_OVERLAPPEDWINDOW,10,10,1024,650,NULL,NULL,GetModuleHandle(NULL),NULL);
 SetForegroundWindow(w);SetCursorPos(410,320);
 int count=0,unexpected=0;
 scs_value_t v={};v.type=SCS_VALUE_TYPE_fplacement;
 scs_value_t s={};s.type=SCS_VALUE_TYPE_bool;s.value_bool.value=1;
 receive("",0,&s,lights);
 events[4](4,nullptr,nullptr);
 for(int t=0;t<380;t++){
  MSG m; while(PeekMessage(&m,0,0,0,PM_REMOVE)){
   if((m.message==WM_KEYDOWN||m.message==WM_KEYUP)&&m.wParam=='L'){
    printf("%d %d\n",t,m.message);
    count++;if((t<140||t>=180)&&(t<235||t>=260))unexpected++;
   }
   DispatchMessage(&m);
  }
  if(t==30)keybd_event('F',33,0,0);
  if(t==90)keybd_event(VK_SCROLL,70,0,0);
  if(t==100)keybd_event(VK_SCROLL,70,KEYEVENTF_KEYUP,0);
  if(t==180)v.value_fplacement.orientation.heading=.1f;
  if(t==230)v.value_fplacement.orientation.heading=0;
  if(t==235)mouse_event(MOUSEEVENTF_WHEEL,0,0,120,0);
  if(t==260)events[3](3,nullptr,nullptr);
  receive("",0,&v,head);events[2](2,nullptr,nullptr);
  if(t==60||t==140||t==200||t==300)mouse_event(MOUSEEVENTF_LEFTDOWN,0,0,0,0);
  if(t==70||t==150||t==210||t==310)mouse_event(MOUSEEVENTF_LEFTUP,0,0,0,0);
  if(t==330)keybd_event('F',33,KEYEVENTF_KEYUP,0);
  Sleep(10);
 }
 close();FreeLibrary(lib);
 printf("key events %d, unexpected %d\n",count,unexpected);
 return count!=4||unexpected!=0;
}
