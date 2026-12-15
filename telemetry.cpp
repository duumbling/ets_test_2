#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include "sdk/scssdk_telemetry.h"
#include "cab.h"

static HANDLE mapping;
static Shared *bus;
static Frame current;
static const char *names[N]={
 "truck.light.parking","truck.light.beam.high","truck.hazard.warning","truck.light.beacon",
 "truck.wipers","truck.cruise_control",nullptr,nullptr,"truck.lblinker","truck.rblinker",
 "truck.brake.parking","truck.engine.enabled",nullptr,nullptr
};
static void publish(){
 current.stamp=GetTickCount();
 InterlockedIncrement(&bus->seq);
 bus->frame=current;
 InterlockedIncrement(&bus->seq);
}
static void event(scs_event_t id,const void*,scs_context_t){
 if(id==SCS_TELEMETRY_EVENT_paused)current.playing=0;
 if(id==SCS_TELEMETRY_EVENT_started)current.playing=1;
 publish();
}
static void channel(scs_string_t,scs_u32_t,const scs_value_t *value,scs_context_t ctx){
 unsigned i=(unsigned)(UINT_PTR)ctx;
 if(i==N){
  current.valid=value!=nullptr;
  if(value){
   const auto &p=value->value_fplacement;
   current.eye={{p.position.x,p.position.y,p.position.z},p.orientation.heading,p.orientation.pitch,p.orientation.roll};
  }
  return;
 }
 unsigned bit=1u<<i;
 current.known&=~bit;current.on&=~bit;
 if(!value)return;
 current.known|=bit;
 if(i==5?value->value_float.value>0:value->value_bool.value!=0)current.on|=bit;
}
extern "C" __declspec(dllexport) void scs_telemetry_shutdown(){
 if(bus){current.playing=0;publish();UnmapViewOfFile(bus);bus=nullptr;}
 if(mapping){CloseHandle(mapping);mapping=nullptr;}
}
extern "C" __declspec(dllexport) scs_result_t scs_telemetry_init(scs_u32_t version,const scs_telemetry_init_params_t *params){
 if(version!=SCS_TELEMETRY_VERSION_1_00&&version!=SCS_TELEMETRY_VERSION_1_01)return SCS_RESULT_unsupported;
 if(!params)return SCS_RESULT_invalid_parameter;
 auto p=static_cast<const scs_telemetry_init_params_v100_t*>(params);
 mapping=CreateFileMappingW(INVALID_HANDLE_VALUE,nullptr,PAGE_READWRITE,0,sizeof(Shared),BUS);
 if(!mapping)return SCS_RESULT_generic_error;
 bus=(Shared*)MapViewOfFile(mapping,FILE_MAP_WRITE,0,0,sizeof(Shared));
 if(!bus){scs_telemetry_shutdown();return SCS_RESULT_generic_error;}
 current={};current.pid=GetCurrentProcessId();bus->seq=0;publish();
 const scs_event_t events[]={SCS_TELEMETRY_EVENT_frame_end,SCS_TELEMETRY_EVENT_paused,SCS_TELEMETRY_EVENT_started};
 for(auto id:events)if(p->register_for_event(id,event,nullptr)!=SCS_RESULT_ok){
  scs_telemetry_shutdown();return SCS_RESULT_generic_error;
 }
 if(p->register_for_channel("truck.head.offset",SCS_U32_NIL,SCS_VALUE_TYPE_fplacement,SCS_TELEMETRY_CHANNEL_FLAG_no_value,channel,(void*)N)!=SCS_RESULT_ok){
  scs_telemetry_shutdown();return SCS_RESULT_generic_error;
 }
 for(unsigned i=0;i<N;i++)if(names[i])
  p->register_for_channel(names[i],SCS_U32_NIL,i==5?SCS_VALUE_TYPE_float:SCS_VALUE_TYPE_bool,SCS_TELEMETRY_CHANNEL_FLAG_no_value,channel,(void*)(UINT_PTR)i);
 p->common.log(SCS_LOG_TYPE_message,"CabFocus: telemetry connected");
 return SCS_RESULT_ok;
}
