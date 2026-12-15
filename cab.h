#pragma once
#include <math.h>
enum { N=14 };
typedef struct {float x,y,z;} Vec;
typedef struct {Vec pos;float heading,pitch,roll;} Pose;
typedef struct {Pose eye;unsigned pid,stamp,playing,valid,known,on;} Frame;
#ifdef _WIN32
#define BUS L"Local\\CabFocus.v2"
typedef struct {volatile LONG seq;Frame frame;} Shared;
#endif
static inline Vec add(Vec a,Vec b,float k){
 Vec v={a.x+k*b.x,a.y+k*b.y,a.z+k*b.z};return v;
}
static inline float dot(Vec a,Vec b){return a.x*b.x+a.y*b.y+a.z*b.z;}
typedef struct {Vec right,up,forward;} Basis;
static inline Basis axes(Pose p){
 float h=p.heading*6.2831853f,t=p.pitch*6.2831853f,r=p.roll*6.2831853f;
 float c=cosf(h),s=sinf(h),a=cosf(t),b=sinf(t);
 Vec x={c,0,-s},y={s*b,a,c*b},f={-s*a,b,-c*a},zero={0,0,0};
 Basis basis={add(add(zero,x,cosf(r)),y,sinf(r)),add(add(zero,y,cosf(r)),x,-sinf(r)),f};
 return basis;
}
// Coordinates relative to the image centre, Y down. Focal length in pixels.
static inline Vec ray(Basis m,float x,float y,float focal){
 Vec v=add(add(m.forward,m.right,x/focal),m.up,-y/focal),zero={0,0,0};
 return add(zero,v,1/sqrtf(dot(v,v)));
}
static inline int project(Basis m,Vec delta,float focal,float *x,float *y){
 float depth=dot(delta,m.forward);
 if(!(depth>.04f))return 0;
 *x=focal*dot(delta,m.right)/depth;*y=-focal*dot(delta,m.up)/depth;
 return isfinite(*x)&&isfinite(*y);
}
// Closest points on two sight lines. Reject almost parallel rays and skew observations.
static inline int triangulate(Vec a,Vec u,Vec b,Vec v,Vec *out){
 Vec d=add(b,a,-1);
 float c=dot(u,v),det=1-c*c;
 if(det<.003f)return 0;
 float t=(dot(d,u)-c*dot(d,v))/det,s=t*c-dot(d,v);
 if(t<.15f||s<.15f||t>2.5f||s>2.5f)return 0;
 Vec p=add(a,u,t),gap=add(add(b,v,s),p,-1);
 if(dot(gap,gap)>.000625f)return 0;
 *out=add(p,gap,.5f);return 1;
}
