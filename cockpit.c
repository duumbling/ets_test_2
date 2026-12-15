#define _UNICODE
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <windowsx.h>
#include <mmsystem.h>
#include <wchar.h>
#include <math.h>

#include "cab.h"
enum { W=420,H=148 };
typedef struct { const wchar_t *id,*label; int scan; } Control;
static Control keys[N]={
 {L"lights",L"СВЕТ",38},{L"beam",L"ДАЛЬНИЙ",37},{L"hazard",L"АВАРИЙКА",34},{L"beacon",L"МАЯЧОК",24},
 {L"wipers",L"ДВОРНИКИ",25},{L"cruise",L"КРУИЗ",46},{L"dash",L"БОРТ. ПК",23},{L"horn",L"СИГНАЛ",35},
 {L"left",L"ЛЕВЫЙ",26},{L"right",L"ПРАВЫЙ",27},{L"brake",L"РУЧНИК",57},{L"engine",L"МОТОР",18},
 {L"down",L"ОПУСТИТЬ СТЕКЛО",49},{L"up",L"ПОДНЯТЬ СТЕКЛО",50}
};
static HWND panel,game;
static int active,hover=-1,pressed=-1,sound,hot,error;
static DWORD since;
static wchar_t ini[MAX_PATH];
static unsigned char wav[44+3600];
static void initSound(void){
 if(!sound)return;
 memcpy(wav,"RIFF\x34\x0e\0\0WAVEfmt \x10\0\0\0\1\0\1\0\x22\x56\0\0\x44\xac\0\0\2\0\x10\0data\x10\x0e\0\0",44);
 unsigned seed=42;
 for(int i=0;i<1800;i++){
   seed=1664525*seed+1013904223;
   short s=(short)(exp(-(i%1100)/180.)*(i>=1100?.38:1.)*(10000*sin(i*.27)+((int)(seed>>16)-32768)*.38));
   memcpy(wav+44+i*2,&s,2);
 }
}
static void clickSound(void){
 if(sound)PlaySound((LPCWSTR)wav,NULL,SND_MEMORY|SND_ASYNC|SND_NODEFAULT);
}
static int isGame(HWND w){
 DWORD pid=0,n=MAX_PATH;
 wchar_t path[MAX_PATH];
 GetWindowThreadProcessId(w,&pid);
 HANDLE p=OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION,FALSE,pid);
 if(!p)return 0;
 int ok=QueryFullProcessImageName(p,0,path,&n);
 CloseHandle(p);
 wchar_t *base=ok?wcsrchr(path,L'\\'):NULL;
 return base&&!_wcsicmp(base+1,L"eurotrucks2.exe");
}
static int sendKey(int i,int up){

 INPUT in={0};
 in.type=INPUT_KEYBOARD;
 in.ki.wScan=keys[i].scan;
 in.ki.dwFlags=KEYEVENTF_SCANCODE|(up?KEYEVENTF_KEYUP:0);
 return SendInput(1,&in,sizeof in)==1;
}
static void release(void){
 if(pressed>=0){if(!sendKey(pressed,1))error=1; pressed=-1;}
}
static void press(void){
 if(hover<0||pressed>=0)return;
 if((GetForegroundWindow()!=game||!isGame(game)))return;
 error=!sendKey(hover,0);
 if(!error){pressed=hover; since=GetTickCount(); clickSound();}
}
typedef struct { Vec point,origin,dir; int set; } Anchor;
static Anchor anchors[N];
static Shared *bus;
static Frame frame;
static int zoomKey,zoomFov,wheel,drag,travel;
static int editing,slot,freeAim,fov,depth,radius,ready,profile,dx,dy,mx,my;
static wchar_t section[32],notice[100];
static DWORD notified;
static int down(int vk){return (GetAsyncKeyState(vk)&0x8000)!=0;}
static int clamp(int x,int a,int b){return x<a?a:x>b?b:x;}
static void notify(const wchar_t *s){
 wcscpy(notice,s);notified=GetTickCount();
}
static int readFrame(void){
 if(!bus){
  HANDLE h=OpenFileMapping(FILE_MAP_READ,FALSE,BUS);
  if(!h)return 0;
  bus=MapViewOfFile(h,FILE_MAP_READ,0,0,sizeof(Shared));CloseHandle(h);
  if(!bus)return 0;
 }
 DWORD pid=0;GetWindowThreadProcessId(game,&pid);
 for(int i=0;i<4;i++){
  LONG before=bus->seq;
  MemoryBarrier();Frame f=bus->frame;MemoryBarrier();
  if((before&1)||before!=bus->seq)continue;
  if(f.pid!=pid||!f.playing||!f.valid||GetTickCount()-f.stamp>350)return 0;
  frame=f;return 1;
 }
 return 0;
}
static void loadProfile(void){
 int count=0;
 swprintf(section,32,L"Cabin%d",profile);
 for(int i=0;i<N;i++){
  Anchor *a=&anchors[i];
  a->set=GetPrivateProfileStruct(section,keys[i].id,a,sizeof *a,ini)!=0;
  count+=a->set;
 }
 editing=!count;
}
static void save(Anchor a){
 if(!WritePrivateProfileStruct(section,keys[slot].id,a.set?&a:NULL,sizeof a,ini)){
  notify(L"Нет доступа к CabFocus.ini");return;
 }
 anchors[slot]=a;
 notify(!a.set?L"Удалено":a.set==1?L"Точка сохранена":L"Глубина уточнена");
 clickSound();
}
static void aim(int operation){
 RECT r;GetClientRect(game,&r);
 int x=r.right/2,y=r.bottom/2;
 mx=clamp(mx,32-x,x-32);my=clamp(my,32-y,y-32);
 POINT p={x+mx,y+my};ClientToScreen(game,&p);
 SetWindowPos(panel,HWND_TOPMOST,p.x-W/2,p.y-H/2,W,H,SWP_NOACTIVATE|SWP_SHOWWINDOW);
 hover=-1;dx=dy=0;
 ready=x>50&&y>50&&readFrame();
 if(!ready){drag=0;release();return;}
 int angle=zoomKey&&down(zoomKey)?zoomFov:fov;
 float focal=x/tanf(angle*.00872664626f);
 Basis m=axes(frame.eye);
 Vec origin=frame.eye.pos;
 if(editing){
  Vec dir=ray(m,mx,my,focal);
  if(operation==1){
   Anchor a={add(origin,dir,depth*.001f),origin,dir,1};save(a);
  }else if(operation==2){
   Anchor a=anchors[slot];
   if(!a.set||!triangulate(a.origin,a.dir,origin,dir,&a.point))
    notify(L"Сместите голову вбок и повторите");
   else {a.set=2;save(a);}
  }else if(operation==3){Anchor empty={0};save(empty);}
  return;
 }
 float best=radius*radius,second=1e8f;
 for(int i=0;i<N;i++){
  float u,v;
  if(!anchors[i].set||!project(m,add(anchors[i].point,origin,-1),focal,&u,&v))continue;
  u-=mx;v-=my;
  float d=u*u+v*v;
  if(d<best){
   if(hover>=0)second=best;
   hover=i;best=d;dx=lroundf(u);dy=lroundf(v);
  }else if(d<second)second=d;
 }
 if(second<radius*radius&&sqrtf(second)-sqrtf(best)<4)hover=-1;
 if(!down(hot))return;
 if(drag){
  if(abs(travel)>=24){
   int known=frame.known&(1<<10),on=frame.on&(1<<10);
   if(!known||((travel>0)!=!!on)){hover=10;press();}
   drag=0;
  }else if(!down(VK_RBUTTON))drag=0;
  return;
 }
 if(operation==2&&hover==10){drag=1;travel=0;return;}
 if(operation==1||(operation==4&&(hover==0||hover==4)))press();
}
static void paint(HWND w){
 PAINTSTRUCT ps;HDC out=BeginPaint(w,&ps),d=CreateCompatibleDC(out);
 HBITMAP bmp=CreateCompatibleBitmap(out,W,H);
 HGDIOBJ prev=SelectObject(d,bmp);
 RECT area={0,0,W,H};FillRect(d,&area,GetStockObject(BLACK_BRUSH));
 SelectObject(d,GetStockObject(NULL_BRUSH));
 int hit=ready&&!editing&&hover>=0;
 int cx=W/2,cy=H/2;
 COLORREF color=editing?RGB(255,185,69):RGB(89,255,220);
 int age=GetTickCount()-since;
 if(pressed>=0)color=RGB(255,220,122);
 HPEN pen=CreatePen(PS_SOLID,2,color);
 HGDIOBJ oldpen=SelectObject(d,pen);
 if(hit){
  int size=radius-(pressed>=0&&age<150?5:0);
  int x=cx+dx,y=cy+dy;
  Ellipse(d,x-size,y-size,x+size,y+size);
 }
 Ellipse(d,cx-3,cy-3,cx+4,cy+4);
 wchar_t s[150]=L"";
 if(!ready)wcscpy(s,L"Нет данных кабины  /  проверьте DLL и паузу");
 else if(drag)wcscpy(s,L"↓  затянуть     /     ↑  отпустить");
 else if(error)wcscpy(s,L"Ошибка отправки клавиши");
 else if(notice[0]&&GetTickCount()-notified<950)wcscpy(s,notice);
 else if(editing)swprintf(s,150,L"%02d  ·  %ls  %ls  /  ЛКМ записать",slot+1,keys[slot].label,anchors[slot].set?L"✓":L"");
 else if(hit){
  int bit=1<<hover;
  swprintf(s,150,L"%ls  %ls  ·  %ls",keys[hover].label,
    frame.known&bit?(frame.on&bit?L"ВКЛ":L"ВЫКЛ"):L"",hover==7||hover>=12?L"удерживать":hover==10?L"ЛКМ или ПКМ ↕":hover==0||hover==4?L"ЛКМ или колесо":L"ЛКМ");
 }
 if(s[0]){
  HFONT font=CreateFont(-16,0,0,0,600,0,0,0,DEFAULT_CHARSET,0,0,ANTIALIASED_QUALITY,0,L"Segoe UI");
  HGDIOBJ prevfont=SelectObject(d,font);
  SetTextAlign(d,TA_CENTER);SetBkColor(d,RGB(12,21,28));SetTextColor(d,color);
  TextOut(d,cx,7,s,wcslen(s));SelectObject(d,prevfont);DeleteObject(font);
 }
 BitBlt(out,0,0,W,H,d,0,0,SRCCOPY);
 SelectObject(d,oldpen);DeleteObject(pen);SelectObject(d,prev);DeleteObject(bmp);DeleteDC(d);EndPaint(w,&ps);
}
static void tick(void){
 static int wasEdit,wasLeft,wasRight,wasDelete;
 HWND fg=GetForegroundWindow();
 int edit=down(VK_SCROLL),left=down(VK_LBUTTON),right=down(VK_RBUTTON),del=down(VK_DELETE);
 if(!down(hot)||!fg||IsIconic(fg)||(active&&fg!=game)){
  if(active){release();ShowWindow(panel,SW_HIDE);active=0;}
 }else if(active||isGame(fg)){
  if(!active){
   active=1;game=fg;drag=wheel=0;mx=my=0;error=0;
   wasLeft=left;wasRight=right;wasDelete=del;
  }
  if(edit&&!wasEdit){editing=!editing;drag=0;release();notice[0]=0;error=0;}
  int op=left&&!wasLeft?1:right&&!wasRight?2:del&&!wasDelete?3:wheel?4:0;
  wheel=0;
  aim(op);
  if(pressed>=0){
   int hold=pressed==7||pressed>=12;
   if((hold&&!left)||GetTickCount()-since>=(hold?5000:120))release();
  }
  InvalidateRect(panel,NULL,FALSE);
 }
 wasEdit=edit;wasLeft=left;wasRight=right;wasDelete=del;
}
static LRESULT CALLBACK proc(HWND w,UINT m,WPARAM wp,LPARAM lp){
 switch(m){
 case WM_INPUT:
  if(active&&GetForegroundWindow()==game){
   RAWINPUT in;UINT n=sizeof in;
   if(GetRawInputData((HRAWINPUT)lp,RID_INPUT,&in,&n,sizeof(RAWINPUTHEADER))==sizeof in&&in.header.dwType==RIM_TYPEMOUSE){
    RAWMOUSE mouse=in.data.mouse;
    if(drag)travel=clamp(travel+mouse.lLastY,-60,60);
    else if(freeAim&&!(mouse.usFlags&MOUSE_MOVE_ABSOLUTE)){mx+=mouse.lLastX;my+=mouse.lLastY;}
    if(!editing&&(mouse.usButtonFlags&RI_MOUSE_WHEEL))wheel=1;
    if(editing&&(mouse.usButtonFlags&RI_MOUSE_WHEEL)){
     slot=(slot+N+((SHORT)mouse.usButtonData>0?-1:1))%N;notice[0]=0;
    }
   }
  }
  break;
 case WM_HOTKEY:DestroyWindow(w);return 0;
 case WM_TIMER:tick();return 0;
 case WM_PAINT:paint(w);return 0;
 case WM_DESTROY:release();PostQuitMessage(0);return 0;
 }
 return DefWindowProc(w,m,wp,lp);
}
static int option(const wchar_t *name,int def,int low,int high){
 return clamp(GetPrivateProfileInt(L"Focus",name,def,ini),low,high);
}
int WINAPI wWinMain(HINSTANCE h,HINSTANCE prev,LPWSTR args,int show){
 (void)prev;(void)args;(void)show;
 SetProcessDPIAware();
 HANDLE lock=CreateMutex(NULL,FALSE,L"Local\\CabFocusHelper");
 if(!lock||GetLastError()==ERROR_ALREADY_EXISTS)return 1;
 if(GetModuleFileName(NULL,ini,MAX_PATH)>=MAX_PATH-16)return 2;
 wcscpy(wcsrchr(ini,L'\\')+1,L"CabFocus.ini");
 for(int i=0;i<N;i++){
  int code=GetPrivateProfileInt(L"Keys",keys[i].id,keys[i].scan,ini);
  if(code>0&&code<89)keys[i].scan=code;
 }
 hot=option(L"HoldVK",70,1,254);
 sound=option(L"Sound",1,0,1);initSound();
 freeAim=option(L"FreeCursor",0,0,1);
 fov=option(L"HorizontalFOV",77,25,145);
 zoomKey=option(L"ZoomVK",0,0,254);
 zoomFov=option(L"ZoomFOV",35,10,145);
 depth=option(L"DepthMM",700,150,2500);
 radius=option(L"Radius",20,6,36);
 profile=option(L"Profile",1,1,99);loadProfile();
 WNDCLASS wc={0};wc.hInstance=h;wc.lpfnWndProc=proc;wc.lpszClassName=L"CabFocus";
 if(!RegisterClass(&wc))return 3;
 panel=CreateWindowEx(WS_EX_LAYERED|WS_EX_TRANSPARENT|WS_EX_NOACTIVATE|WS_EX_TOOLWINDOW,
  wc.lpszClassName,L"CabFocus",WS_POPUP,0,0,W,H,NULL,NULL,h,NULL);
 if(!panel)return 4;
 RAWINPUTDEVICE rid={1,2,RIDEV_INPUTSINK,panel};
 if(!RegisterRawInputDevices(&rid,1,sizeof rid)||!RegisterHotKey(panel,1,MOD_CONTROL|MOD_ALT|MOD_NOREPEAT,VK_END)||
    !SetLayeredWindowAttributes(panel,0,255,LWA_COLORKEY)){
  MessageBox(NULL,L"Проверьте мышь и Ctrl+Alt+End",L"CabFocus",MB_ICONERROR);return 5;
 }
 if(!SetTimer(panel,1,16,NULL))return 6;
 MSG msg;while(GetMessage(&msg,NULL,0,0)>0){TranslateMessage(&msg);DispatchMessage(&msg);}
 return 0;
}
