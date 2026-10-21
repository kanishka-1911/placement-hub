package com.placementhub.placementhub.service;

import com.placementhub.placementhub.dto.EligibilityResponse;
import com.placementhub.placementhub.dto.JobEligibilityResponse;
import com.placementhub.placementhub.entity.Job;
import com.placementhub.placementhub.entity.StudentProfile;
import com.placementhub.placementhub.entity.User;
import com.placementhub.placementhub.repository.JobRepository;
import com.placementhub.placementhub.repository.StudentProfileRepository;
import com.placementhub.placementhub.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.Collections;
import java.util.Objects;

@Service
public class EligibilityService {

    private final JobRepository jobRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final UserRepository userRepository;

    public EligibilityService(
            JobRepository jobRepository,
            StudentProfileRepository studentProfileRepository,
            UserRepository userRepository) {

        this.jobRepository = jobRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.userRepository = userRepository;
    }

public EligibilityResponse checkEligibility(
        String email, Long jobId) {

    User user = userRepository.findByEmail(email)
            .orElseThrow(() ->
                    new RuntimeException("User not found"));

    StudentProfile student = studentProfileRepository
            .findByUser(user)
            .orElseThrow(() ->
                    new RuntimeException("Student profile not found"));

    Job job = jobRepository.findById(jobId)
            .orElseThrow(() ->
                    new RuntimeException("Job not found"));

    List<String> reasons = getEligibilityReasons(student, job);

    return new EligibilityResponse(
            job.getId(),
            job.getTitle(),
            reasons.isEmpty(),
            reasons
    );
}


public List<JobEligibilityResponse> getAllJobEligibility(
        String email) {

    User user = userRepository.findByEmail(email)
            .orElseThrow(() ->
                    new RuntimeException("User not found"));

    StudentProfile student = studentProfileRepository
            .findByUser(user)
            .orElseThrow(() ->
                    new RuntimeException("Student profile not found"));

    return jobRepository.findAll()
            .stream()
            .map(job -> {
                List<String> reasons =
                        getEligibilityReasons(student, job);

                return new JobEligibilityResponse(
                        job.getId(),
                        job.getTitle(),
                        job.getCompany().getName(),
                        reasons.isEmpty(),
                        reasons
                );
            })
            .toList();
}

private List<String> getEligibilityReasons(
        StudentProfile profile, Job job) {

    List<String> reasons = new ArrayList<>();

    // 1. Check CGPA
    if (profile.getCgpa() == null
            || profile.getCgpa() < job.getMinimumCgpa()) {
        reasons.add("CGPA is below the required minimum");
    }

    // 2. Check active backlogs
    if (profile.getActiveBacklogs() == null
            || profile.getActiveBacklogs() > job.getMaximumBacklogs()) {
        reasons.add("Active backlogs exceed the allowed maximum");
    }

    // 3. Check graduation year
    if (profile.getGraduationYear() == null
            || !profile.getGraduationYear()
                    .equals(job.getEligibleGraduationYear())) {
        reasons.add("Graduation year does not match");
    }

    // 4. Check department
    boolean departmentAllowed =
            job.getAllowedDepartments() != null
            && profile.getDepartment() != null
            && job.getAllowedDepartments().stream()
                    .filter(Objects::nonNull)
                    .anyMatch(department ->
                            department.equalsIgnoreCase(
                                    profile.getDepartment()));

    if (!departmentAllowed) {
        reasons.add("Department is not eligible");
    }

    // 5. Check required skills
    Set<String> studentSkills = profile.getSkills() == null
            ? Collections.emptySet()
            : profile.getSkills();

    Set<String> requiredSkills = job.getRequiredSkills() == null
            ? Collections.emptySet()
            : job.getRequiredSkills();

    Set<String> normalizedStudentSkills = studentSkills.stream()
            .filter(Objects::nonNull)
            .map(String::trim)
            .map(String::toLowerCase)
            .collect(Collectors.toSet());

    Set<String> missingSkills = requiredSkills.stream()
            .filter(Objects::nonNull)
            .filter(skill ->
                    !normalizedStudentSkills.contains(
                            skill.trim().toLowerCase()))
            .collect(Collectors.toSet());

    if (!missingSkills.isEmpty()) {
        reasons.add("Missing required skills: "
                + String.join(", ", missingSkills));
    }

    return reasons;
}

}