
package com.rohini.jobtracker.service;

import com.rohini.jobtracker.model.JobApplication;
import com.rohini.jobtracker.repository.JobApplicationRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class JobApplicationService {

    private final JobApplicationRepository repository;

    public JobApplicationService(JobApplicationRepository repository) {
        this.repository = repository;
    }

    public List<JobApplication> getAllApplications() {
        return repository.findAll();
    }

    public Optional<JobApplication> getApplicationById(Long id) {
        return repository.findById(id);
    }

    public JobApplication addApplication(JobApplication application) {
        return repository.save(application);
    }

    public JobApplication updateApplication(Long id, JobApplication updatedApplication) {

        JobApplication existingApplication = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        existingApplication.setCompanyName(updatedApplication.getCompanyName());
        existingApplication.setJobRole(updatedApplication.getJobRole());
        existingApplication.setLocation(updatedApplication.getLocation());
        existingApplication.setStatus(updatedApplication.getStatus());
        existingApplication.setJobType(updatedApplication.getJobType());
        existingApplication.setApplicationDate(updatedApplication.getApplicationDate());

        return repository.save(existingApplication);
    }

    public void deleteApplication(Long id) {
        repository.deleteById(id);
    }

}
